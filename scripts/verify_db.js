
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
    console.log('Testing connection to Supabase...');

    // Try to select from public.users
    const { data, error } = await supabase
        .from('users')
        .select('count', { count: 'exact', head: true });

    if (error) {
        console.error('Error connecting to public.users:', error.message);
        if (error.code === '42P01') {
            console.error('Table does not exist!');
        }
    } else {
        console.log('Successfully connected to public.users table.');
    }
}

testConnection();
