'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function NewClientOnboarding() {
  const router = useRouter();
  const [rut, setRut] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [generatedQR, setGeneratedQR] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Para efectos de demo, asignaremos a la primera filial que exista
      const { data: branchData } = await shecqrBrowserClient.from('shecqr_branches').select('id').limit(1).single();
      
      const identityQR = `SHECQR-ID-${rut.replace(/[^0-9kK]/g, '')}-${Date.now().toString().slice(-6)}`;
      
      const { data, error } = await shecqrBrowserClient.from('shecqr_clients').insert({
        rut,
        full_name: name,
        phone,
        address,
        qr_identity: identityQR,
        branch_id: branchData?.id
      }).select().single();

      if (error) throw error;
      
      setGeneratedQR(data.qr_identity);
    } catch (error) {
      console.error('Error registrando cliente:', error);
      alert('Error registrando cliente en la base de datos.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-12 max-w-4xl mx-auto space-y-12">
      <header className="flex items-center gap-4">
        <button 
          onClick={() => router.push('/shecqr/branch/dashboard')}
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
        >
          <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">Alta de Cliente</h1>
          <p className="text-emerald-500/70 mt-1">Registrar identidad para cobranza presencial</p>
        </div>
      </header>

      {!generatedQR ? (
        <form onSubmit={handleRegister} className="bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 space-y-6 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.15)] transform transition-transform hover:-translate-y-1 duration-500 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">RUT del Cliente</label>
              <input 
                type="text" 
                required
                value={rut}
                onChange={e => setRut(e.target.value)}
                placeholder="12.345.678-9"
                className="w-full bg-[#121214] border border-white/5 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Teléfono Móvil</label>
              <input 
                type="tel" 
                required
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+56 9 1234 5678"
                className="w-full bg-[#121214] border border-white/5 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-600"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-400 mb-2">Nombre Completo</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Juan Pérez González"
                className="w-full bg-[#121214] border border-white/5 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-600"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-400 mb-2">Dirección de Cobranza (Física)</label>
              <input 
                type="text" 
                required
                value={address}
                onChange={e => setAddress(e.target.value)}
                placeholder="Av. Providencia 1234, Santiago"
                className="w-full bg-[#121214] border border-white/5 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-600"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-white/5">
            <button 
              type="submit"
              disabled={loading || !rut || !name}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center"
            >
              {loading ? (
                <span className="animate-spin w-6 h-6 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                'Registrar Cliente y Generar QR'
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-12 text-center space-y-8 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.15)] relative overflow-hidden transform transition-all hover:-translate-y-1 duration-500">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center rotate-12 shadow-[0_20px_40px_-10px_rgba(16,185,129,0.4)] ring-1 ring-emerald-400/50">
            <svg className="w-10 h-10 text-[#030712] -rotate-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-white">¡Cliente Registrado!</h2>
            <p className="text-emerald-500 mt-2">La identidad digital ha sido sellada en la base de datos.</p>
          </div>

          <div className="bg-[#0A0A0B]/80 border border-white/10 rounded-2xl p-8 max-w-sm mx-auto shadow-inner">
            {/* Simulación visual de un QR */}
            <div className="w-48 h-48 mx-auto bg-white p-2 rounded-xl">
               <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${generatedQR}`} alt="QR Cliente" className="w-full h-full object-contain mix-blend-multiply" />
            </div>
            <p className="mt-6 text-sm text-gray-500 font-mono tracking-widest">{generatedQR}</p>
          </div>

          <p className="text-gray-400 text-sm max-w-md mx-auto">
            Este código QR servirá como "Firma de Recibí Conforme" cada vez que el cliente pague efectivo al cobrador. Entrégaselo al cliente.
          </p>

          <div className="pt-4 flex justify-center gap-4">
            <button 
              onClick={() => router.push('/shecqr/branch/loans/new')}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
            >
              Proceder a Emitir Crédito
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
