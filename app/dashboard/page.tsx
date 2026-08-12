'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function MatrixDashboard() {
  const router = useRouter();
  const [branches, setBranches] = useState<any[]>([]);
  const [totalCapital, setTotalCapital] = useState(0);

  useEffect(() => {
    async function loadData() {
      const { data } = await shecqrBrowserClient.from('shecqr_branches').select('*, shecqr_loans(count)');
      if (data) {
        let total = 0;
        const formatted = data.map(b => {
          total += Number(b.wallet_balance_clp);
          return {
            id: b.id,
            name: b.name,
            walletBalance: b.wallet_balance_clp,
            activeLoans: b.shecqr_loans[0]?.count || 0
          };
        });
        setBranches(formatted);
        setTotalCapital(total);
      }
    }
    loadData();
  }, []);

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto space-y-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white">Centro de Mando Financiero</h1>
          <p className="text-emerald-500/80 mt-2 text-lg">Control Global de Sucursales y Liquidez (Matriz)</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <button 
            onClick={() => router.push('/shecqr/branch/clients/new')}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold transition-all border border-white/10 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Alta Cliente Directo
          </button>
          <button 
            onClick={() => router.push('/shecqr/dashboard/treasury')}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-bold shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Inyectar Capital (Tesorería)
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-[#121214]/60 backdrop-blur-3xl p-8 rounded-[2rem] border border-white/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.15)] hover:border-emerald-500/30 transform transition-all hover:-translate-y-1 duration-500">
          <h3 className="text-sm font-medium text-gray-400">Capital Asignado (Filiales)</h3>
          <p className="text-4xl font-bold text-emerald-400 mt-2">${totalCapital.toLocaleString('es-CL')}</p>
        </div>
        <div className="bg-[#121214]/60 backdrop-blur-3xl p-8 rounded-[2rem] border border-white/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.15)] hover:border-emerald-500/30 transform transition-all hover:-translate-y-1 duration-500">
          <h3 className="text-sm font-medium text-gray-400">Total Créditos Activos</h3>
          <p className="text-4xl font-bold text-white mt-2">303</p>
        </div>
        <div className="bg-[#121214]/60 backdrop-blur-3xl p-8 rounded-[2rem] border border-white/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.15)] hover:border-emerald-500/30 transform transition-all hover:-translate-y-1 duration-500">
          <h3 className="text-sm font-medium text-gray-400">Proyección Intereses (M+1)</h3>
          <p className="text-4xl font-bold text-emerald-500 mt-2">$4.305.000</p>
        </div>
      </div>

      <div className="bg-[#121214]/80 backdrop-blur-3xl rounded-[2rem] border border-white/10 overflow-hidden shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.1)] transform transition-transform hover:-translate-y-1 duration-500">
        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Red de Filiales</h2>
          <span className="bg-emerald-500/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30">
            Control de Auditoría Activo
          </span>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-white/[0.02] text-gray-400 uppercase text-xs tracking-wider font-bold">
            <tr>
              <th className="px-8 py-4">Sucursal</th>
              <th className="px-8 py-4">Saldo Billetera (Para Prestar)</th>
              <th className="px-8 py-4">Créditos Emitidos</th>
              <th className="px-8 py-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {branches.map((branch) => (
              <tr 
                key={branch.id} 
                onClick={() => router.push(`/shecqr/dashboard/branch/${branch.id}`)}
                className="hover:bg-white/[0.02] cursor-pointer transition-colors group"
              >
                <td className="px-8 py-6 font-medium text-emerald-50">{branch.name}</td>
                <td className="px-8 py-6 font-mono text-emerald-400 text-lg font-bold">
                  ${branch.walletBalance.toLocaleString('es-CL')}
                </td>
                <td className="px-8 py-6 text-gray-300">{branch.activeLoans}</td>
                <td className="px-8 py-6 text-right">
                  <button className="text-emerald-500 hover:text-emerald-300 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    Auditar Cartera →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
