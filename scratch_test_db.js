require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SHECQR_SUPABASE_URL,
  process.env.SHECQR_SERVICE_ROLE_KEY
);

async function checkDB() {
  const { data, error } = await supabase.from('shecqr_clients').select('*').limit(1);
  if (error) {
    console.error('Error fetching clients:', error);
  } else {
    console.log('Success! Table exists. Data:', data);
  }
}

checkDB();
