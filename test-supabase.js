const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('Testing Supabase Connection...')
console.log('URL:', supabaseUrl)
console.log('Key length:', supabaseKey ? supabaseKey.length : 0)

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
    try {
        const { data, error } = await supabase.from('service_categories').select('*').limit(1)
        if (error) {
            console.error('Error connecting:', error.message)
        } else {
            console.log('Connection successful! Data:', data)
        }
    } catch (err) {
        console.error('Unexpected error:', err)
    }
}

testConnection()
