'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';
import { calculateDistanceInMeters } from '@/lib/shecqr/geoUtils';
import Link from 'next/link';

export default function MobilePaymentGeofenced() {
  const router = useRouter();
  
  const [qrCode, setQrCode] = useState('');
  const [clientData, setClientData] = useState<any>(null);
  
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const searchClientByQR = async () => {
    if (!qrCode) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/worker/clients/search?qr=${qrCode}`);
      const data = await res.json();
        
      if (!res.ok) throw new Error(data.error);
      setClientData(data);
    } catch (err) {
      alert('Cliente no encontrado');
      setClientData(null);
    } finally {
      setLoading(false);
    }
  };

  const verifyLocationAndDistance = () => {
    if (!clientData || !clientData.latitude || !clientData.longitude) {
      alert('Este cliente no tiene coordenadas registradas.');
      return;
    }
    
    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const workerLat = pos.coords.latitude;
        const workerLng = pos.coords.longitude;
        setLocation({ lat: workerLat, lng: workerLng });
        
        const dist = calculateDistanceInMeters(
          workerLat, workerLng, 
          Number(clientData.latitude), Number(clientData.longitude)
        );
        
        setDistance(dist);
        setIsGettingLocation(false);
      },
      (err) => {
        alert('Error obteniendo tu GPS. Actívalo para cobrar.');
        setIsGettingLocation(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const processPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientData || distance === null || !location) return;
    
    // Regla de Geocercado (MAX 50 metros)
    const isSuspicious = distance > 50;
    
    if (isSuspicious) {
      const confirmFraud = confirm(`¡ALERTA GEOCERCADO!\nEstás a ${distance.toFixed(0)} metros del domicilio registrado. ¿Estás seguro de registrar este cobro? Será marcado como sospechoso en la Matriz.`);
      if (!confirmFraud) return;
    }

    setLoading(true);
    try {
      // Registrar el pago via API (Proxy Admin para saltar RLS temporalmente)
      const res = await fetch('/api/worker/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          latitude: location.lat,
          longitude: location.lng,
          distance_to_client: distance,
          status: isSuspicious ? 'SUSPICIOUS' : 'COMPLETED'
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setSuccess(true);
    } catch (err) {
      alert('Error procesando pago');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-[#121214] border border-emerald-500/30 rounded-2xl p-8 text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="w-16 h-16 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Pago Recibido</h2>
          <p className="text-emerald-500 mt-2">Transacción auditada por GPS.</p>
        </div>
        <Link href="/worker/dashboard" className="w-full block bg-emerald-600 text-white font-bold py-4 rounded-xl mt-4 text-center">
          Volver al Inicio
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Cobro en Terreno</h1>
        <p className="text-gray-400 text-sm mt-1">Escáner y geocercado</p>
      </header>

      {!clientData ? (
        <div className="space-y-4">
          <div className="bg-[#121214] p-4 rounded-xl border border-white/5 space-y-4">
            <div>
               <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Ingresar Código QR o Documento</label>
               <input 
                 type="text" value={qrCode} onChange={e => setQrCode(e.target.value)}
                 className="w-full bg-[#030712] border border-white/10 rounded-xl p-4 text-white font-mono text-sm"
                 placeholder="SHECQR-..."
               />
            </div>
            <button 
              onClick={searchClientByQR} disabled={!qrCode || loading}
              className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl disabled:opacity-50"
            >
              {loading ? 'Buscando...' : 'Buscar Cliente'}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={processPayment} className="space-y-5">
          <div className="bg-[#121214] p-4 rounded-xl border border-white/10">
            <h3 className="text-white font-bold">{clientData.full_name}</h3>
            <p className="text-gray-400 text-sm">{clientData.document_type}: {clientData.document_number}</p>
            <p className="text-gray-500 text-xs mt-2 truncate">{clientData.address}</p>
          </div>

          <div className="bg-emerald-500/5 p-4 rounded-xl border border-emerald-500/20">
            <h4 className="text-emerald-500 text-xs font-bold uppercase mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              Auditoría Geográfica
            </h4>
            
            {distance === null ? (
              <button 
                type="button" onClick={verifyLocationAndDistance} disabled={isGettingLocation}
                className="w-full bg-[#030712] border border-emerald-500/50 text-emerald-400 font-bold py-3 rounded-lg text-sm"
              >
                {isGettingLocation ? 'Calculando Geocercado...' : 'Validar Distancia al Domicilio'}
              </button>
            ) : (
              <div className={`p-3 rounded-lg border flex justify-between items-center ${distance <= 50 ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-red-900/20 border-red-500/50'}`}>
                <div>
                  <p className={`text-sm font-bold ${distance <= 50 ? 'text-emerald-400' : 'text-red-400'}`}>
                    Estás a {distance.toFixed(1)} metros
                  </p>
                  <p className="text-xs text-gray-500">{distance <= 50 ? 'Rango Válido (<50m)' : 'FUERA DE RANGO. Se marcará sospechoso.'}</p>
                  <div className="text-[10px] text-gray-500 mt-2 font-mono">
                    <p>C: {Number(clientData.latitude).toFixed(5)}, {Number(clientData.longitude).toFixed(5)}</p>
                    {location && <p>T: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>}
                  </div>
                </div>
                {distance <= 50 ? (
                  <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                ) : (
                  <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Monto a Recibir (R$ / CLP)</label>
            <input 
              type="number" required value={amount} onChange={e => setAmount(e.target.value)} disabled={distance === null}
              className="w-full bg-[#121214] border border-white/10 rounded-xl p-4 text-white text-2xl font-bold disabled:opacity-50"
              placeholder="0.00"
            />
          </div>

          <button 
            type="submit" disabled={loading || !amount || distance === null}
            className={`w-full font-bold py-4 rounded-xl disabled:opacity-50 ${distance && distance > 50 ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-emerald-600 text-white hover:bg-emerald-500'}`}
          >
            {loading ? 'Procesando...' : (distance && distance > 50 ? 'Forzar Cobro (Auditoría)' : 'Recibir Pago Seguro')}
          </button>
        </form>
      )}
    </div>
  );
}
