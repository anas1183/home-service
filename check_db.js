
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkData() {
    console.log('--- START DEBUG ---')

    // Check Services (Expected: Public)
    const { data: services, error: sError } = await supabase.from('services').select('id, name, provider_id')
    if (sError) console.error('Services Error:', sError.message)
    else console.log(`Services Found: ${services.length}`, services)

    // Check Bookings (Expected: Restricted via RLS, so logic might block this script)
    const { data: bookings, error: bError } = await supabase.from('bookings').select('id, provider_id, status')
    if (bError) console.error('Bookings Error:', bError.message)
    else console.log(`Bookings Found (Anon): ${bookings.length}`, bookings)

    console.log('--- END DEBUG ---')
}

checkData()
