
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

async function createMockUser(email, password, name, role) {
    console.log(`Creating user: ${email} (${role})...`);

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                name,
                role
            }
        }
    });

    if (error) {
        console.error(`Error creating ${email}:`, error.message);
    } else {
        // Check if user object is present (might be null if email confirm is on and auto-confirm is off)
        if (data.user) {
            console.log(`Successfully created user: ${data.user.email} (ID: ${data.user.id})`);

            // If session is null, it means email confirmation is required/sent
            if (!data.session) {
                console.log('  -> Email confirmation required (or "Confirm email" is enabled in Dashboard).');
            } else {
                console.log('  -> User signed in automatically.');
            }
        } else {
            console.log(`Request sent for ${email}, but no user object returned (Response ID: ${data?.user?.id || 'N/A'}).`);
        }
    }
}

async function seed() {
    await createMockUser('customer@example.com', 'password123', 'John Doe', 'customer');
    await createMockUser('provider@example.com', 'password123', 'Jane Smith', 'provider');
}

seed();
