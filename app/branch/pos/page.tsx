'use client';

import { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function BranchPOS() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Escanear QR, 2: Detalle Pago, 3: Foto Dinero, 4: Confirmar, 5: Éxito
  const [clientQR, setClientQR] = useState('');
  const [amount, setAmount] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  
  const webcamRef = useRef<Webcam>(null);

  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setPhoto(imageSrc);
      setStep(4); // Finalizar
    }
  }, [webcamRef]);

  const simulateQRScan = () => {
    setClientQR('QR_HASH_98273918273');
    setStep(2);
  };

  const processPayment = async () => {
    try {
      // Intentar buscar el préstamo del cliente (o tomar el primero activo para demo)
      const { data: loans } = await shecqrBrowserClient
        .from('shecqr_loans')
        .select('id')
        .eq('status', 'ACTIVE')
        .limit(1);

      const loanId = loans && loans.length > 0 ? loans[0].id : null;

      if (loanId) {
        await shecqrBrowserClient.from('shecqr_payments').insert({
          loan_id: loanId,
          amount_paid: Number(amount),
          payment_method: 'CASH',
          cashier_rut: 'CAJERO-DEMO',
          evidence_url: 'base64-photo-omitted-for-demo' // En prod se sube a Storage
        });
      }

      setStep(5);
    } catch (err) {
      console.error('Error procesando pago:', err);
      alert('Error guardando el pago en la base de datos.');
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <header className="flex justify-between items-center bg-[#121214] p-4 rounded-xl border border-emerald-900/30">
        <div>
          <h1 className="text-xl font-bold text-white">POS Filial: Recepción de Efectivo</h1>
          <p className="text-emerald-500 text-sm">Cajero: Juan Pérez | Filial Santiago Centro</p>
        </div>
        <div className="text-right">
          <p className="text-gray-400 text-sm">Billetera Filial</p>
          <p className="text-emerald-400 font-mono font-bold">$15.000.000</p>
        </div>
      </header>

      {/* Flujo POS */}
      <div className="bg-[#121214]/80 backdrop-blur-3xl border border-emerald-900/40 rounded-[2rem] overflow-hidden p-6 md:p-12 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.15)] transform transition-transform hover:-translate-y-1 duration-500 relative">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
        
        {/* Paso 1: QR */}
        {step === 1 && (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 mx-auto bg-emerald-500/20 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm14 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold">Paso 1: Identidad del Cliente</h2>
              <p className="text-gray-400 mt-2">Escanea el código QR de la credencial del cliente para validar el <strong>RECIBÍ CONFORME</strong>.</p>
            </div>
            
            {/* Aquí iría html5-qrcode. Para demo, un botón */}
            <div className="pt-8">
              <button onClick={simulateQRScan} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-xl font-bold text-lg w-full md:w-auto shadow-lg shadow-emerald-900/20 transition-all">
                Activar Cámara para Escanear QR
              </button>
            </div>
          </div>
        )}

        {/* Paso 2: Detalles */}
        {step === 2 && (
          <div className="space-y-8 max-w-md mx-auto">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-emerald-400">Cliente Identificado</h2>
              <p className="text-gray-400 mt-1">Hash: {clientQR}</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300">Monto a Recibir (Efectivo)</label>
                <div className="mt-2 relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="text-emerald-500 font-bold">$</span>
                  </div>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="block w-full rounded-lg border-0 py-4 pl-10 bg-white/5 text-white ring-1 ring-inset ring-white/10 focus:ring-2 focus:ring-emerald-500 sm:text-xl font-mono"
                    placeholder="0"
                  />
                </div>
              </div>
              
              <button 
                onClick={() => setStep(3)}
                disabled={!amount}
                className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white py-4 rounded-lg font-bold text-lg transition-all"
              >
                Continuar a Evidencia Fotográfica
              </button>
            </div>
          </div>
        )}

        {/* Paso 3: Foto del Efectivo */}
        {step === 3 && (
          <div className="text-center space-y-6">
            <h2 className="text-2xl font-bold">Paso 3: Evidencia Física</h2>
            <p className="text-gray-400">Enfoca el fajo de billetes recibidos para sellar la operación.</p>
            
            <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-xl border-4 border-emerald-900/50">
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                videoConstraints={{ facingMode: "environment" }}
                className="w-full"
              />
              <div className="absolute inset-0 border-2 border-emerald-500/50 border-dashed m-8 pointer-events-none rounded-lg" />
            </div>

            <div className="pt-4 flex justify-center gap-4">
              <button onClick={() => setStep(2)} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-lg font-bold">Volver</button>
              <button onClick={capturePhoto} className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-emerald-900/20">
                Capturar Billetes
              </button>
            </div>
          </div>
        )}

        {/* Paso 4: Confirmación */}
        {step === 4 && photo && (
          <div className="text-center space-y-8">
            <div className="w-20 h-20 mx-auto bg-emerald-500 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-[#0A0A0B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-white">Pago Listo para Sellar</h2>
              <p className="text-emerald-500 mt-2 font-mono text-xl">${Number(amount).toLocaleString('es-CL')}</p>
            </div>

            <div className="mx-auto w-48 h-48 rounded-xl overflow-hidden border-2 border-emerald-500 shadow-xl shadow-emerald-900/20">
              <img src={photo} alt="Evidencia Efectivo" className="w-full h-full object-cover" />
            </div>

            <button onClick={processPayment} className="bg-emerald-600 hover:bg-emerald-500 text-white px-12 py-4 rounded-xl font-bold text-xl shadow-lg shadow-emerald-900/20 w-full md:w-auto">
              Sellar e Inyectar a Matriz
            </button>
          </div>
        )}

        {/* Paso 5: Éxito */}
        {step === 5 && (
          <div className="text-center space-y-8 py-10">
            <div className="w-24 h-24 mx-auto bg-emerald-500 rounded-full flex items-center justify-center animate-bounce">
              <svg className="w-12 h-12 text-[#0A0A0B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-white">¡Pago Sancionado Exitosamente!</h2>
              <p className="text-gray-400 mt-2">La matriz ha recibido los fondos y la cuota del cliente ha sido rebajada.</p>
            </div>

            <button onClick={() => router.push('/shecqr/branch/dashboard')} className="bg-white/10 hover:bg-white/20 text-white px-12 py-4 rounded-xl font-bold text-xl transition-all">
              Volver al Menú de la Filial
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
