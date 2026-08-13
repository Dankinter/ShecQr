import '@/app/globals.css';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'shecQR | Core Bancario',
  description: 'Sistema integral de administración financiera, colocación de créditos y recaudación en terreno',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'shecQR',
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
};

export default function ShecQRLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.className} bg-slate-950 text-white min-h-screen selection:bg-emerald-500/30 font-sans antialiased relative`}>
        {/* Ambient Glows */}
        <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-emerald-900/20 to-transparent pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 -left-24 w-72 h-72 bg-emerald-900/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex min-h-screen flex-col">
          {/* NavBar Superior - Branding shecQR */}
          <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/60 shadow-2xl shadow-black/50">
            <div className="container flex h-16 items-center mx-auto px-6">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center font-bold text-slate-950 shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/50">
                  SQ
                </div>
                <span className="font-bold text-2xl tracking-tighter text-white">
                  shec<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">QR</span>
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 relative z-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
