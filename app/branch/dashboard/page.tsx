'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';

export default function BranchDashboard() {
  const router = useRouter();

  const [clients, setClients] = useState<any[]>([]);
  const [branchBalance, setBranchBalance] = useState<number>(0);
  const [activeLoansCount, setActiveLoansCount] = useState<number>(0);

  useEffect(() => {
    async function loadData() {
      // Seleccionamos la sucursal 1 (demo)
      const { data: branches } = await shecqrBrowserClient.from('shecqr_branches').select('*').limit(1);
      if (branches && branches.length > 0) {
        setBranchBalance(branches[0].wallet_balance_clp);
        
        const { data: loans } = await shecqrBrowserClient
          .from('shecqr_loans')
          .select('*, shecqr_clients(*)')
          .eq('branch_id', branches[0].id);
          
        if (loans) {
          setActiveLoansCount(loans.filter(l => l.status === 'ACTIVE').length);
          const mapped = loans.map(l => ({
            rut: l.shecqr_clients?.rut,
            name: l.shecqr_clients?.full_name,
            loanAmount: l.principal_amount,
            months: l.months_duration,
            nextDueDate: new Date(l.issued_at).toLocaleDateString(),
            status: l.status === 'DEFAULTED' ? 'MOROSO' : 'AL_DIA'
          }));
          setClients(mapped);
        }
      }
    }
    loadData();
  }, []);

  return (
    <div className="p-4 md:p-12 max-w-7xl mx-auto space-y-12">
      <header>
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-emerald-600">
          Operación Filial: Santiago Centro
        </h1>
        <p className="text-emerald-500/70 mt-2 text-lg">Centro de mando de sucursal shecQR</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Panel Izquierdo: Resumen de Billetera */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-emerald-900/40 to-[#121214] backdrop-blur-3xl border border-emerald-500/20 rounded-[2rem] p-10 relative overflow-hidden shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.15)] transform transition-transform hover:-translate-y-1 duration-500">
            <h3 className="text-emerald-500 font-bold uppercase tracking-widest text-sm">Billetera Disponible</h3>
            <p className="text-5xl font-black text-white mt-4 font-mono">${branchBalance.toLocaleString('es-CL')}</p>
            <p className="text-gray-400 mt-4 leading-relaxed">
              Este es el capital que tienes autorizado por la Matriz para emitir préstamos hoy.
            </p>
          </div>
          
          <div className="bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 flex justify-between items-center shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.15)] transform transition-all hover:-translate-y-1 duration-500">
            <div>
              <h3 className="text-gray-400 font-medium">Créditos Activos en Calle</h3>
              <p className="text-3xl font-bold text-white mt-1">{activeLoansCount}</p>
            </div>
            <div className="text-right">
              <h3 className="text-gray-400 font-medium">Recaudación (Hoy)</h3>
              <p className="text-3xl font-bold text-emerald-400 mt-1">$450.000</p>
            </div>
          </div>
        </div>

        {/* Panel Derecho: Acciones Rápidas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* Alta de Clientes */}
          <button 
            onClick={() => router.push('/shecqr/branch/clients/new')}
            className="group relative bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 text-left hover:border-emerald-500/50 hover:bg-emerald-900/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.2)] transform transition-all hover:-translate-y-1 duration-500 overflow-hidden"
          >
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-all shadow-inner">
              <svg className="w-6 h-6 text-emerald-400 drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">Alta de Cliente</h3>
            <p className="text-gray-400 mt-2 text-sm">Registrar un nuevo deudor y generar su Identidad QR.</p>
          </button>

          {/* Simulador / Emisor */}
          <button 
            onClick={() => router.push('/shecqr/branch/loans/new')}
            className="group relative bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 text-left hover:border-emerald-500/50 hover:bg-emerald-900/10 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] hover:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.2)] transform transition-all hover:-translate-y-1 duration-500 overflow-hidden"
          >
            <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-all shadow-inner">
              <svg className="w-6 h-6 text-emerald-400 drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white">Emitir Préstamo</h3>
            <p className="text-gray-400 mt-2 text-sm">Simular crédito, acordar tasa y desembolsar saldo.</p>
          </button>

          {/* POS Caja */}
          <button 
            onClick={() => router.push('/shecqr/branch/pos')}
            className="group sm:col-span-2 relative bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-[2rem] p-8 text-left shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.3)] hover:shadow-[0_30px_70px_-10px_rgba(16,185,129,0.4)] transform transition-all hover:-translate-y-2 duration-500 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white drop-shadow-lg">Terminal de Caja POS</h3>
                <p className="text-emerald-100 mt-1 drop-shadow">Escanear QR de cliente, cobrar efectivo y tomar foto.</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
          </button>

        </div>
      </div>

      {/* SECCIÓN NUEVA: Cartera de Clientes de la Filial */}
      <div className="bg-[#121214]/80 backdrop-blur-3xl border border-white/10 rounded-[2rem] overflow-hidden shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8)] transform transition-all hover:-translate-y-1 duration-500 mt-8">
        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Mi Cartera de Deudores</h2>
          <button className="text-emerald-500 hover:text-emerald-400 text-sm font-bold flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar mi Cartera
          </button>
        </div>

        <table className="w-full text-left">
          <thead className="bg-white/[0.02] text-gray-400 uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="px-8 py-4">Cliente</th>
              <th className="px-8 py-4">Deuda Vigente</th>
              <th className="px-8 py-4 text-center">Cuotas (Meses)</th>
              <th className="px-8 py-4">Próximo Vencimiento</th>
              <th className="px-8 py-4">Estado</th>
              <th className="px-8 py-4 text-right">Acción</th>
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
                  <button onClick={() => router.push('/shecqr/branch/pos')} className="text-emerald-500 hover:text-white transition-colors font-bold">
                    Cobrar Cuota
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
