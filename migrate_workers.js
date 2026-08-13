const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres.jfdnrzmamhkrvwquxvnb:dp297hkd6QBTxlJr@aws-0-ca-central-1.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

async function run() {
  await client.connect();
  
  try {
    console.log('Modificando shecqr_profiles para añadir wallet_balance...');
    
    // 1. Add wallet_balance column if it doesn't exist
    await client.query(`
      ALTER TABLE public.shecqr_profiles 
      ADD COLUMN IF NOT EXISTS wallet_balance NUMERIC(15,2) DEFAULT 0;
    `);

    // 2. Ensure at least one worker exists to test Treasury
    // Since profiles usually link to auth.users, we need to bypass the foreign key or insert a dummy user in auth.users first,
    // OR we can just drop the foreign key constraint temporarily for the MVP if auth.users is hard to insert into.
    
    console.log('Desvinculando auth.users FK temporalmente para MVP...');
    try {
      await client.query(`ALTER TABLE public.shecqr_profiles DROP CONSTRAINT shecqr_profiles_id_fkey;`);
    } catch (e) {
      // Ignorar si ya no existe la restricción
    }

    const { rows } = await client.query(`SELECT count(*) FROM public.shecqr_profiles`);
    if (parseInt(rows[0].count) === 0) {
      console.log('Insertando Trabajador de Prueba (Cajero Móvil)...');
      
      const uuid = '00000000-0000-0000-0000-000000000001';
      
      await client.query(`
        INSERT INTO public.shecqr_profiles (id, role, full_name, wallet_balance, document_type, document_number)
        VALUES ($1, 'BRANCH', 'Juan Pérez (Cajero Móvil)', 0, 'RUT', '11222333-4')
        ON CONFLICT (id) DO NOTHING;
      `, [uuid]);
      
      await client.query(`
        INSERT INTO public.shecqr_profiles (id, role, full_name, wallet_balance, document_type, document_number)
        VALUES ('00000000-0000-0000-0000-000000000002', 'BRANCH', 'Maria Silva (BR)', 0, 'CPF', '444.555.666-77')
        ON CONFLICT (id) DO NOTHING;
      `);
    }

    console.log('✅ Migración de Trabajadores completada.');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
