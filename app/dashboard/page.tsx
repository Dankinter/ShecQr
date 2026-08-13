'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { shecqrBrowserClient } from '@/lib/shecqr/supabase';
import AuditTable from '@/components/dashboard/AuditTable';

export default function MatrixDashboard() {
  const router = useRouter();
  const [workers, setWorkers] = useState<any[]>([]);
  const [totalCapital, setTotalCapital] = useState(0);
  const [isCreatingWorker, setIsCreatingWorker] = useState(false);
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerRut, setNewWorkerRut] = useState('');

  useEffect(() => {
    async function loadData() {
      // Cargar trabajadores móviles (profiles con rol BRANCH) y contar cobros (loans/payments simulados)
      const { data } = await shecqrBrowserClient.from('shecqr_profiles').select('*').eq('role', 'BRANCH');
      
      if (data) {
        // En una implementación real haríamos un left join con pagos, por ahora formateamos a los trabajadores
        const formatted = data.map((worker: any) => ({
          ...worker,
          activeLoans: 0 // Mock por ahora
        }));
        
        const total = formatted.reduce((sum: number, w: any) => sum + Number(w.wallet_balance || 0), 0);
        
        setWorkers(formatted);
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
            onClick={() => router.push('/branch/clients/new')}
            className="bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold transition-all border border-white/10 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            Alta Cliente Directo
          </button>
          <button 
            onClick={() => setIsCreatingWorker(true)}
            className="bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-400 px-6 py-3 rounded-xl font-bold border border-emerald-500/30 transition-all flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Nuevo Trabajador
          </button>
          <button 
            onClick={() => router.push('/dashboard/treasury')}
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

      <div className="bg-[#121214]/80 backdrop-blur-3xl rounded-[2rem] border border-white/10 overflow-hidden shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8)] mt-8">
        <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-white/5">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            Fuerza de Terreno Móvil
          </h2>
        </div>
        
        <table className="w-full text-left">
          <thead className="bg-white/[0.02] text-gray-400 uppercase text-xs tracking-wider font-bold">
            <tr>
              <th className="px-8 py-4">Trabajador (Cajero)</th>
              <th className="px-8 py-4 text-center">Billetera Móvil (Liquidez)</th>
              <th className="px-8 py-4 text-center">Auditoría / Estado</th>
              <th className="px-8 py-4 text-right">Acción CEO</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {workers.map((worker) => (
              <tr 
                key={worker.id} 
                className="hover:bg-white/[0.02] transition-colors group"
              >
                <td className="px-8 py-6">
                  <p className="font-bold text-white text-lg group-hover:text-emerald-400 transition-colors">
                    {worker.full_name}
                  </p>
                  <p className="text-gray-500 text-sm mt-1">ID: {worker.id.split('-')[0]}</p>
                </td>
                <td className="px-8 py-6 text-center">
                  <span className="font-mono text-emerald-400 font-bold text-lg bg-emerald-400/10 px-4 py-2 rounded-xl">
                    ${Number(worker.wallet_balance || 0).toLocaleString('es-CL')}
                  </span>
                </td>
                <td className="px-8 py-6 text-center">
                  <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30">
                    ACTIVO EN CALLE
                  </span>
                </td>
                <td className="px-8 py-6 text-right">
                  <button 
                    onClick={() => router.push(`/branch/dashboard`)}
                    className="bg-white/5 hover:bg-emerald-600 text-white font-bold py-2 px-6 rounded-xl transition-all hover:scale-105 active:scale-95"
                  >
                    Auditar Worker
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* SECCIÓN NUEVA: Auditoría de Pagos Avanzada */}
      <AuditTable />

      {/* Modal Crear Trabajador */}
      {isCreatingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#121214] border border-white/10 p-8 rounded-2xl w-full max-w-md shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-2">Asignar Trabajador</h3>
            <p className="text-gray-400 mb-6 text-sm">Crea una cuenta para tu fuerza de terreno.</p>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-300">Nombre Completo</label>
                <input 
                  type="text" 
                  value={newWorkerName}
                  onChange={(e) => setNewWorkerName(e.target.value)}
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ej: Juan Pérez"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-300">RUT</label>
                <input 
                  type="text" 
                  value={newWorkerRut}
                  onChange={(e) => setNewWorkerRut(e.target.value)}
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:ring-2 focus:ring-emerald-500 font-mono"
                  placeholder="Ej: 19.123.456-7"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => setIsCreatingWorker(false)}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-400 bg-white/5 hover:bg-white/10 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => {
                    // Lógica real de inserción a Supabase pendiente
                    alert('Trabajador creado en UI. Pendiente link BD.');
                    setIsCreatingWorker(false);
                  }}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
                >
                  Crear Cuenta
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
