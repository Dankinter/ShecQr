'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Webcam from 'react-webcam';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function MobileClientRegistration() {
  const router = useRouter();
  
  const [docType, setDocType] = useState('CPF');
  const [docNumber, setDocNumber] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState('');
  const [gettingLocation, setGettingLocation] = useState(false);
  
  const [showWebcam, setShowWebcam] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const webcamRef = useRef<Webcam>(null);

  const [loading, setLoading] = useState(false);
  const [generatedQR, setGeneratedQR] = useState('');

  const captureGPS = () => {
    setGettingLocation(true);
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('GPS no soportado en este navegador');
      setGettingLocation(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGettingLocation(false);
      },
      (err) => {
        setLocationError('Permiso GPS denegado o error de señal');
        setGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const capturePhoto = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      setPhoto(imageSrc);
      setShowWebcam(false);
    }
  }, [webcamRef]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) {
      alert('Debes capturar el GPS para registrar al cliente');
      return;
    }
    setLoading(true);
    
    try {
      const response = await fetch('/api/worker/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          document_type: docType,
          document_number: docNumber,
          full_name: name,
          phone,
          address,
          latitude: location.lat,
          longitude: location.lng
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Error en el servidor');
      }

      setGeneratedQR(data.qr_identity);
    } catch (error: any) {
      console.error('Error registrando cliente:', error);
      alert('Error registrando cliente: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (generatedQR) {
    return (
      <div className="bg-[#121214] border border-emerald-500/30 rounded-2xl p-6 text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="w-16 h-16 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-400">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Cliente Registrado</h2>
          <p className="text-sm text-emerald-500 mt-1">Identidad y GPS sellados.</p>
        </div>
        <div className="bg-white p-2 rounded-xl w-48 mx-auto">
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${generatedQR}`} alt="QR" className="w-full h-full mix-blend-multiply" />
        </div>
        <button 
          onClick={() => router.push('/worker/dashboard')}
          className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl"
        >
          Volver a Inicio
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">Nuevo Cliente</h1>
        <p className="text-gray-400 text-sm mt-1">Alta georreferenciada en terreno</p>
      </header>

      <form onSubmit={handleRegister} className="space-y-5">
        
        {/* Sección Documento */}
        <div className="flex gap-2">
          <div className="w-1/3">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tipo</label>
            <select 
              value={docType} onChange={e => setDocType(e.target.value)}
              className="w-full bg-[#121214] border border-white/10 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
            >
              <option value="CPF">CPF (BR)</option>
              <option value="RUT">RUT (CL)</option>
              <option value="DNI">DNI (AR/PE)</option>
            </select>
          </div>
          <div className="w-2/3">
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Documento</label>
            <input 
              type="text" required value={docNumber} onChange={e => setDocNumber(e.target.value)}
              className="w-full bg-[#121214] border border-white/10 rounded-xl p-3 text-white focus:border-emerald-500 outline-none"
              placeholder="123.456.789-00"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Nombre Completo</label>
          <input 
            type="text" required value={name} onChange={e => setName(e.target.value)}
            className="w-full bg-[#121214] border border-white/10 rounded-xl p-3 text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Teléfono</label>
          <input 
            type="tel" required value={phone} onChange={e => setPhone(e.target.value)}
            className="w-full bg-[#121214] border border-white/10 rounded-xl p-3 text-white"
            placeholder="+55 11 99999-9999"
          />
        </div>

        {/* Sección GPS Obligatoria */}
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
          <label className="block text-xs font-bold text-emerald-500 uppercase mb-2 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Validación de Ubicación
          </label>
          
          {location ? (
            <div className="bg-[#030712] rounded-lg p-3 border border-emerald-500/30 flex justify-between items-center">
              <div>
                <p className="text-xs text-white">Coordenadas Fijadas</p>
                <p className="text-[10px] text-gray-500 font-mono">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>
              </div>
              <span className="text-emerald-500">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </span>
            </div>
          ) : (
            <button 
              type="button" onClick={captureGPS} disabled={gettingLocation}
              className="w-full py-3 bg-[#030712] border border-emerald-500/50 rounded-lg text-emerald-400 text-sm font-bold active:scale-95 transition-transform"
            >
              {gettingLocation ? 'Obteniendo señal GPS...' : 'Fijar GPS del Domicilio'}
            </button>
          )}
          {locationError && <p className="text-red-400 text-xs mt-2">{locationError}</p>}
        </div>

        {/* Sección Foto */}
        <div className="bg-white/5 rounded-xl p-4">
          {!photo && !showWebcam ? (
             <button type="button" onClick={() => setShowWebcam(true)} className="w-full py-3 text-sm font-bold text-gray-300 border border-white/20 rounded-lg">
               Tomar Foto de Fachada / Documento
             </button>
          ) : showWebcam ? (
            <div className="space-y-2">
              <div className="rounded-lg overflow-hidden border border-emerald-500 relative">
                <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={{ facingMode: "environment" }} className="w-full" />
              </div>
              <button type="button" onClick={capturePhoto} className="w-full bg-emerald-600 text-white font-bold py-2 rounded-lg text-sm">
                Capturar Foto
              </button>
            </div>
          ) : (
            <div className="space-y-2 relative">
              <img src={photo!} alt="Evidencia" className="w-full rounded-lg border border-white/20 opacity-80" />
              <button type="button" onClick={() => {setPhoto(null); setShowWebcam(true);}} className="absolute top-2 right-2 bg-black/60 p-2 rounded-full backdrop-blur-sm">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>
            </div>
          )}
        </div>

        <button 
          type="submit"
          disabled={loading || !location || !docNumber}
          className="w-full bg-emerald-600 text-white font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.2)] disabled:opacity-50 disabled:shadow-none active:scale-95 transition-transform"
        >
          {loading ? 'Registrando...' : 'Sellar Registro del Cliente'}
        </button>
      </form>
    </div>
  );
}
