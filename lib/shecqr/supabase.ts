import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SHECQR_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SHECQR_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Faltan variables de entorno para shecQR Supabase. El módulo funcionará en modo Demo (offline).');
}

/**
 * Cliente público (Anon) para uso en componentes de React (Frontend).
 * Respeta Row Level Security (RLS).
 */
export const shecqrBrowserClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
  },
});

/**
 * Cliente con Service Role Key. 
 * SOLO DEBE SER USADO EN EL BACKEND (Rutas API, Webhooks, Oráculo WhatsApp).
 * BYPASSA RLS (Tiene acceso total a la DB de shecQR).
 */
export const getShecqrAdminClient = () => {
  const serviceRoleKey = process.env.SHECQR_SERVICE_ROLE_KEY || '';
  if (!serviceRoleKey) {
    throw new Error('Missing SHECQR_SERVICE_ROLE_KEY environment variable.');
  }
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};
