'use client';

import { useState, useEffect } from 'react';
import { formatCLP, parseCLP } from '@/lib/shecqr/utils';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function TreasuryDashboard() {
  const [workers, setWorkers] = useState<any[]>([]);
  const [selectedWorker, setSelectedWorker] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchWorkers() {
      const { data } = await shecqrBrowserClient.from('shecqr_profiles').select('*');
      if (data) {
        setWorkers(data);
        if (data.length > 0) setSelectedWorker(data[0].id);
      }
    }
    fetchWorkers();
  }, []);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const workerToUpdate = workers.find(w => w.id === selectedWorker);
      if (!workerToUpdate) return;
      
      const parsedAmount = parseCLP(amount);
      const newBalance = Number(workerToUpdate.wallet_balance) + parsedAmount;

      const { error } = await shecqrBrowserClient
        .from('shecqr_profiles')
        .update({ wallet_balance: newBalance })
        .eq('id', selectedWorker);
        
      if (error) throw error;

      // Actualizar estado local
      setWorkers(workers.map(w => w.id === selectedWorker ? { ...w, wallet_balance: newBalance } : w));
      alert(`✅ Capital inyectado exitosamente a la billetera del trabajador.`);
      setAmount('');
    } catch (err) {
      console.error(err);
      alert('Error inyectando capital.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-emerald-600">
          Tesorería shecQR
        </h1>
        <p className="text-emerald-500/70 mt-2 text-lg">Inyección manual de liquidez a las billeteras de Trabajadores Móviles</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Panel Izquierdo: Resumen de Matriz */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 relative overflow-hidden group shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.1)] transform transition-transform hover:-translate-y-1 duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all duration-500" />
            <h3 className="text-gray-400 font-medium">Liquidez Total Matriz</h3>
            <p className="text-4xl font-bold text-white mt-2">$150.000.000</p>
            <div className="mt-8 pt-6 border-t border-white/5">
              <h3 className="text-gray-400 font-medium">Capital Asignado en Calle</h3>
              <p className="text-2xl font-bold text-emerald-400 mt-1">$28.700.000</p>
            </div>
          </div>
        </div>

        {/* Panel Derecho: Formulario de Transferencia */}
        <div className="lg:col-span-2">
          <div className="bg-[#121214]/60 backdrop-blur-3xl border border-emerald-900/40 rounded-[2rem] p-8 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.15)] transform transition-transform hover:-translate-y-1 duration-500 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3 relative z-10">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </span>
              Inyectar Saldo Virtual
            </h2>

            <form onSubmit={handleTransfer} className="space-y-6">
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Trabajador Destino (Cajero Móvil)</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {workers.map(w => (
                    <div 
                      key={w.id} 
                      onClick={() => setSelectedWorker(w.id)}
                      className={`cursor-pointer border rounded-2xl p-4 transition-all duration-300 ${
                        selectedWorker === w.id 
                          ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                          : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center font-bold text-gray-400">
                          W
                        </div>
                        <div>
                          <p className="font-bold text-white">{w.full_name}</p>
                          <p className="text-sm text-emerald-500 font-mono mt-0.5">Saldo: ${(Number(w.wallet_balance) || 0).toLocaleString('es-CL')}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Monto a Inyectar (CLP)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <span className="text-emerald-500 font-bold text-xl">$</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={amount}
                    onChange={e => setAmount(formatCLP(e.target.value))}
                    className="block w-full bg-black/40 border border-white/10 rounded-2xl py-5 pl-12 pr-4 text-white text-2xl font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all placeholder-gray-700"
                    placeholder="1.000.000"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading || !amount}
                  className="w-full relative group overflow-hidden rounded-2xl bg-emerald-600 px-6 py-5 text-lg font-bold text-white transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="relative flex items-center justify-center gap-2">
                    {loading ? (
                       <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                    ) : 'Sellar Transferencia en Ledger'}
                  </span>
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
