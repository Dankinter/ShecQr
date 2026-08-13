'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function BranchAuditView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  
  const [branchInfo, setBranchInfo] = useState({
    name: 'Cargando...',
    walletBalance: 0,
    totalIssued: 0,
    collectedToday: 0,
  });

  const [clients, setClients] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      // Cargar Filial
      const { data: branch } = await shecqrBrowserClient.from('shecqr_branches').select('*').eq('id', id).single();
      if (branch) {
        // Cargar Préstamos de la filial
        const { data: loans } = await shecqrBrowserClient
          .from('shecqr_loans')
          .select('*, shecqr_clients(*)')
          .eq('branch_id', id);

        let totalIssued = 0;
        let mapped: any[] = [];

        if (loans) {
          loans.forEach(l => totalIssued += Number(l.principal_amount));
          mapped = loans.map(l => ({
            rut: l.shecqr_clients?.rut,
            name: l.shecqr_clients?.full_name,
            loanAmount: l.principal_amount,
            months: l.months_duration,
            nextDueDate: new Date(l.issued_at).toLocaleDateString(),
            status: l.status === 'DEFAULTED' ? 'MOROSO' : 'AL_DIA'
          }));
        }

        setBranchInfo({
          name: branch.name,
          walletBalance: branch.wallet_balance_clp,
          totalIssued,
          collectedToday: 0 // Simplificado para demo
        });
        setClients(mapped);
      }
    }
    loadData();
  }, [id]);

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto space-y-12">
      <header className="flex items-center gap-4">
        <button 
          onClick={() => router.push('/dashboard')}
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
        >
          <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h1 className="text-3xl font-bold text-white">Auditoría: {branchInfo.name}</h1>
          <p className="text-emerald-500/70 mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Visión en tiempo real de la cartera
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#121214]/60 backdrop-blur-3xl border border-emerald-500/20 rounded-[2rem] p-8 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.15)] transform transition-transform hover:-translate-y-1 duration-500 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
          <h3 className="text-gray-400 font-medium relative z-10">Billetera Disponible</h3>
          <p className="text-4xl font-bold text-emerald-400 mt-2 font-mono relative z-10">${branchInfo.walletBalance.toLocaleString('es-CL')}</p>
        </div>
        <div className="bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(255,255,255,0.05)] transform transition-transform hover:-translate-y-1 duration-500">
          <h3 className="text-gray-400 font-medium">Histórico Emitido</h3>
          <p className="text-4xl font-bold text-white mt-2 font-mono">${branchInfo.totalIssued.toLocaleString('es-CL')}</p>
        </div>
        <div className="bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(255,255,255,0.05)] transform transition-transform hover:-translate-y-1 duration-500">
          <h3 className="text-gray-400 font-medium">Recaudación (Hoy)</h3>
          <p className="text-4xl font-bold text-white mt-2 font-mono">${branchInfo.collectedToday.toLocaleString('es-CL')}</p>
        </div>
      </div>

      <div className="bg-[#121214]/80 backdrop-blur-3xl border border-white/10 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8)] transform transition-all hover:-translate-y-1 duration-500 relative">
        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Cartera de Deudores</h2>
          <button className="text-emerald-500 hover:text-emerald-400 text-sm font-bold flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar Libro
          </button>
        </div>

        <table className="w-full text-left">
          <thead className="bg-white/[0.02] text-gray-400 uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="px-8 py-4">Cliente</th>
              <th className="px-8 py-4">Monto Prestado</th>
              <th className="px-8 py-4 text-center">Cuotas (Meses)</th>
              <th className="px-8 py-4">Próximo Vencimiento</th>
              <th className="px-8 py-4">Estado</th>
              <th className="px-8 py-4 text-right">Acción Matriz</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {clients.map((client, i) => (
              <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-8 py-6">
                  <p className="font-bold text-white">{client.name}</p>
                  <p className="text-sm text-gray-400">{client.rut}</p>
                </td>
                <td className="px-8 py-6 font-mono text-white text-lg">
                  ${client.loanAmount.toLocaleString('es-CL')}
                </td>
                <td className="px-8 py-6 text-center text-emerald-400 font-bold">
                  {client.months}
                </td>
                <td className="px-8 py-6 text-gray-300">
                  {client.nextDueDate}
                </td>
                <td className="px-8 py-6">
                  {client.status === 'AL_DIA' ? (
                    <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30">Al Día</span>
                  ) : (
                    <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold border border-red-500/30">Moroso</span>
                  )}
                </td>
                <td className="px-8 py-6 text-right">
                  <button className="text-gray-400 hover:text-white transition-colors">
                    Intervenir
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
