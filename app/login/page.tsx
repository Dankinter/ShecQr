'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ShecQRLogin() {
  const router = useRouter();
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('BRANCH'); // MATRIZ or BRANCH
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [isRegistering, setIsRegistering] = useState(false);
  const [bankName, setBankName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Aquí irá la lógica real con Supabase
    setTimeout(() => {
      setLoading(false);
      if (role === 'MATRIZ') {
        router.push('/dashboard');
      } else {
        router.push('/worker/dashboard'); // Corregido: antes decía /branch/dashboard pero workers van a su vista
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#121214]/60 backdrop-blur-3xl border border-white/10 rounded-[2rem] p-8 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_40px_rgba(16,185,129,0.15)] relative overflow-hidden transform transition-transform hover:-translate-y-1 duration-500">
        {/* Glow Effects */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-50" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center font-bold text-[#030712] text-2xl mb-6 shadow-lg shadow-emerald-500/30 ring-1 ring-emerald-400/50">
            SQ
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            {isRegistering ? 'Crear Banco' : 'Acceso shecQR'}
          </h1>
          <p className="text-gray-400 mt-2 text-sm">
            {isRegistering ? 'Registra tu institución financiera' : 'Ingresa al portal de administración financiera'}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {!isRegistering && (
            <div className="flex bg-black/40 rounded-xl p-1 border border-white/5">
              <button
                type="button"
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                  role === 'MATRIZ' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                }`}
                onClick={() => setRole('MATRIZ')}
              >
                Dueño (CEO)
              </button>
              <button
                type="button"
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                  role === 'BRANCH' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
                }`}
                onClick={() => setRole('BRANCH')}
              >
                Trabajador
              </button>
            </div>
          )}

          <div className="space-y-4">
            {isRegistering && (
              <div>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
                  placeholder="Nombre del Banco"
                />
              </div>
            )}
            <div>
              <input
                type="text"
                required
                value={rut}
                onChange={(e) => setRut(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all font-mono"
                placeholder={role === 'MATRIZ' ? 'RUT Empresa o Dueño' : 'RUT Trabajador (Ej: 16.699.197-8)'}
              />
            </div>
            <div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="Contraseña"
              />
            </div>
          </div>

          <button
            type="submit"
            suppressHydrationWarning
            disabled={!mounted ? true : (loading || !rut || !password || (isRegistering && !bankName))}
            className="w-full relative group overflow-hidden rounded-xl bg-emerald-600 px-4 py-4 font-bold text-white transition-all hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:hover:shadow-none"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-emerald-400 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Procesando...
                </>
              ) : (
                isRegistering ? 'Crear Banco' : 'Ingresar a shecQR'
              )}
            </span>
          </button>
        </form>

        <div className="mt-6 text-center">
          {role === 'MATRIZ' && (
            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="text-emerald-500 hover:text-emerald-400 text-sm font-medium transition-colors"
            >
              {isRegistering ? '¿Ya tienes un banco? Inicia sesión' : '¿No tienes cuenta? Registra tu Banco'}
            </button>
          )}
          {role === 'BRANCH' && !isRegistering && (
            <p className="text-gray-500 text-xs mt-4">
              Si eres trabajador, pide a tu CEO que te asigne una cuenta.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
