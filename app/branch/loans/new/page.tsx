'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatCLP, parseCLP } from '@/lib/shecqr/utils';

export default function IssueLoan() {
  const router = useRouter();
  const [clientRut, setClientRut] = useState('');
  const [amount, setAmount] = useState('');
  const [months, setMonths] = useState('6');
  const [rate, setRate] = useState('3.5');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const calculateTotal = () => {
    const p = parseCLP(amount) || 0;
    const r = (Number(rate) || 0) / 100;
    const n = Number(months) || 1;
    // Interés simple para demo
    const total = p + (p * r * n);
    return total;
  };

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1500);
  };

  if (success) {
    return (
      <div className="p-4 md:p-12 max-w-2xl mx-auto text-center space-y-8 mt-10">
        <div className="w-24 h-24 mx-auto bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.5)]">
          <svg className="w-12 h-12 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h2 className="text-4xl font-extrabold text-white">Crédito Desembolsado</h2>
          <p className="text-emerald-500 mt-2 text-lg">El capital ha sido restado de la Billetera de la Filial.</p>
        </div>
        
        <div className="bg-[#121214]/50 backdrop-blur-xl border border-emerald-900/40 rounded-3xl p-6 max-w-sm mx-auto text-left space-y-4">
          <div className="flex justify-between border-b border-white/5 pb-2">
             <span className="text-gray-400">Cliente</span>
             <span className="text-white font-medium">{clientRut}</span>
          </div>
          <div className="flex justify-between border-b border-white/5 pb-2">
             <span className="text-gray-400">Monto Emitido</span>
             <span className="text-emerald-400 font-bold">${parseCLP(amount).toLocaleString('es-CL')}</span>
          </div>
          <div className="flex justify-between pb-2">
             <span className="text-gray-400">Total a Recaudar</span>
             <span className="text-white font-bold">${calculateTotal().toLocaleString('es-CL')}</span>
          </div>
        </div>

        <button 
          onClick={() => router.push('/shecqr/branch/dashboard')}
          className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-xl transition-all"
        >
          Volver al Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-12 max-w-5xl mx-auto space-y-12">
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
          <h1 className="text-3xl font-bold text-white">Emitir Préstamo Comercial</h1>
          <p className="text-emerald-500/70 mt-1">Configura las condiciones del crédito a desembolsar</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Formulario */}
        <form onSubmit={handleIssue} className="lg:col-span-2 bg-[#121214]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 space-y-8 shadow-2xl">
          
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-white/10 pb-2">Identificación</h3>
            <label className="block text-sm font-medium text-gray-400 mb-2">RUT del Cliente Pre-aprobado</label>
            <input 
              type="text" 
              required
              value={clientRut}
              onChange={e => setClientRut(e.target.value)}
              placeholder="Ej: 12.345.678-9"
              className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-700"
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-white/10 pb-2">Condiciones Financieras</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Monto a Prestar (CLP)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <span className="text-emerald-500 font-bold text-lg">$</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={amount}
                    onChange={e => setAmount(formatCLP(e.target.value))}
                    className="block w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-10 pr-4 text-white text-xl font-mono focus:ring-2 focus:ring-emerald-500 transition-all placeholder-gray-700"
                    placeholder="1.000.000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Plazo (Meses)</label>
                  <select 
                    value={months}
                    onChange={e => setMonths(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    {[1, 2, 3, 6, 12, 18, 24].map(m => (
                      <option key={m} value={m}>{m} Meses</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Tasa Mensual (%)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={rate}
                      onChange={e => setRate(e.target.value)}
                      className="block w-full bg-black/40 border border-white/10 rounded-xl py-3 px-4 pr-10 text-white focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <span className="text-gray-500">%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Resumen / Simulador */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-b from-emerald-900/20 to-[#121214] border border-emerald-500/20 rounded-3xl p-8 sticky top-24">
            <h3 className="text-emerald-500 font-bold uppercase tracking-widest text-sm mb-6">Proyección Matemática</h3>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Capital Prestado</span>
                <span className="text-white font-mono">${(parseCLP(amount) || 0).toLocaleString('es-CL')}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Total Intereses</span>
                <span className="text-emerald-400 font-mono">+ ${(calculateTotal() - (parseCLP(amount) || 0)).toLocaleString('es-CL')}</span>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-gray-400 text-sm mb-1">Deuda Total a Recaudar</p>
                <p className="text-3xl font-bold text-white font-mono">${calculateTotal().toLocaleString('es-CL')}</p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-gray-400 text-sm mb-1">Cuota Mensual (Aprox)</p>
                <p className="text-xl font-bold text-emerald-300 font-mono">${Math.round(calculateTotal() / (Number(months)||1)).toLocaleString('es-CL')}</p>
              </div>
            </div>

            <button
              onClick={handleIssue}
              disabled={loading || !amount || !clientRut}
              className="w-full relative group overflow-hidden rounded-2xl bg-emerald-600 px-6 py-4 font-bold text-white transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                   <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                ) : 'Aprobar y Desembolsar'}
              </span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
