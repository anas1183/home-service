import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

function getSupabase(request) {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    const options = token ? { global: { headers: { Authorization: `Bearer ${token}` } } } : {}
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        options
    )
}

export async function GET(request) {
    const supabase = getSupabase(request)

    // RLS filters data automatically based on policy
    // Explicitly reference foreign keys to avoid ambiguity
    const { data, error } = await supabase
        .from('bookings')
        .select(`
      *,
      service:services(name, price, image_url),
      provider:users!provider_id(name, email),
      customer:users!customer_id(name, email, phone)
    `)
        .order('booking_date', { ascending: true })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
}

export async function POST(request) {
    const supabase = getSupabase(request)

    try {
        const body = await request.json()

        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Ensure customer_id is the authenticated user
        const payload = { ...body, customer_id: user.id, status: 'pending' }

        const { data, error } = await supabase
            .from('bookings')
            .insert(payload)
            .select()

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data)
    } catch (err) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
}
