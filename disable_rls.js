const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://postgres.jfdnrzmamhkrvwquxvnb:dp297hkd6QBTxlJr@aws-0-ca-central-1.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

async function run() {
  await client.connect();
  
  try {
    console.log('Deshabilitando RLS para permitir lecturas sin login en el MVP...');
    
    await client.query(`
      ALTER TABLE public.shecqr_branches DISABLE ROW LEVEL SECURITY;
      ALTER TABLE public.shecqr_clients DISABLE ROW LEVEL SECURITY;
      ALTER TABLE public.shecqr_loans DISABLE ROW LEVEL SECURITY;
      ALTER TABLE public.shecqr_profiles DISABLE ROW LEVEL SECURITY;
    `);
    
    // Y asegurarnos de que exista al menos una sucursal para que la vean!
    const { rows } = await client.query(`SELECT count(*) FROM public.shecqr_branches`);
    if (parseInt(rows[0].count) === 0) {
      console.log('Insertando sucursal Santiago Centro por defecto...');
      await client.query(`
        INSERT INTO public.shecqr_branches (name, address, capital_assigned)
        VALUES ('Santiago Centro', 'Ahumada 123', 150000000)
      `);
    }

    console.log('✅ RLS deshabilitado exitosamente y data asegurada.');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
