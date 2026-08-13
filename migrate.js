const { Client } = require('pg');
const fs = require('fs');

const client = new Client({
  connectionString: 'postgresql://postgres.jfdnrzmamhkrvwquxvnb:dp297hkd6QBTxlJr@aws-0-ca-central-1.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

async function run() {
  try {
    await client.connect();
    console.log('Connected to Supabase Postgres');
    const sql = fs.readFileSync('supabase/shecqr_schema.sql', 'utf8');
    await client.query(sql);
    console.log('SQL Schema Executed Successfully!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

run();
