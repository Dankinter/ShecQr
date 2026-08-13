'use client';

import { useRouter } from 'next/navigation';

export default function WorkerDashboard() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center">
        <h1 className="text-2xl font-bold text-white mb-2">Hola, Recaudador</h1>
        <p className="text-emerald-400 text-sm">Turno Activo • Zona asignada: Centro</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <button 
          onClick={() => router.push('/worker/clients/new')}
          className="bg-[#121214] border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 hover:border-emerald-500/50 transition-all active:scale-95"
        >
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Alta de Cliente</h2>
            <p className="text-xs text-gray-500 mt-1">Requiere Validación GPS</p>
          </div>
        </button>

        <button 
          onClick={() => router.push('/worker/payments/new')}
          className="bg-[#121214] border border-white/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-4 hover:border-emerald-500/50 transition-all active:scale-95"
        >
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Recibir Pago (Geocercado)</h2>
            <p className="text-xs text-gray-500 mt-1">Cobro en domicilio</p>
          </div>
        </button>
      </div>

      <div className="pt-6 border-t border-white/5">
        <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">Métricas del Turno</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-[#121214] border border-white/5 rounded-xl p-4">
            <div className="text-gray-500 text-xs mb-1">Clientes Visitados</div>
            <div className="text-xl font-bold text-white">0</div>
          </div>
          <div className="bg-[#121214] border border-white/5 rounded-xl p-4">
            <div className="text-gray-500 text-xs mb-1">Recaudación</div>
            <div className="text-xl font-bold text-emerald-400">$0</div>
          </div>
        </div>
      </div>
    </div>
  );
}
