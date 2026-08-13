import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'shecQR Worker App',
  description: 'PWA de operaciones de terreno para shecQR',
  manifest: '/manifest.json',
};

export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 font-sans pb-20">
      {/* Barra superior PWA */}
      <header className="sticky top-0 z-50 bg-[#121214]/80 backdrop-blur-md border-b border-white/5 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-[#030712] font-bold text-xs shadow-lg shadow-emerald-500/20">
            W
          </div>
          <span className="font-bold tracking-wide">Worker App</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
          <span className="text-xs text-gray-400 font-mono">GPS Activo</span>
        </div>
      </header>

      <main className="p-4 relative z-10">
        {children}
      </main>

      {/* Bottom Navigation PWA */}
      <nav className="fixed bottom-0 inset-x-0 h-16 bg-[#121214]/90 backdrop-blur-lg border-t border-white/5 flex items-center justify-around z-50">
        <Link href="/worker/dashboard" className="flex flex-col items-center gap-1 text-emerald-500">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-[10px] font-medium">Inicio</span>
        </Link>
        <Link href="/worker/payments/new" className="flex flex-col items-center gap-1 text-gray-500 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="text-[10px] font-medium">Cobrar</span>
        </Link>
        <Link href="/worker/dashboard" className="flex flex-col items-center gap-1 text-gray-500 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-[10px] font-medium">Perfil</span>
        </Link>
      </nav>
    </div>
  );
}
