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

export async function PUT(request, { params }) {
    const supabase = getSupabase(request)
    const { id } = params

    try {
        const body = await request.json()
        // RLS checks if user is allowed to update this booking
        const { data, error } = await supabase
            .from('bookings')
            .update(body)
            .eq('id', id)
            .select()

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data)
    } catch (err) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
}
