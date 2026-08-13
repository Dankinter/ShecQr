const { Client } = require('pg');
const client = new Client({
  connectionString: 'postgresql://postgres.jfdnrzmamhkrvwquxvnb:dp297hkd6QBTxlJr@aws-0-ca-central-1.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

client.connect().then(() => {
  return client.query("NOTIFY pgrst, 'reload schema';");
}).then(() => {
  console.log('Schema cache reloaded!');
  client.end();
}).catch(err => {
  console.error(err);
  client.end();
});
