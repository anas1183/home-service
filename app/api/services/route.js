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

export async function GET() {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )
    const { data, error } = await supabase
        .from('services')
        .select('*, service_categories(name)')
        .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
}

export async function POST(request) {
    const supabase = getSupabase(request)

    try {
        const body = await request.json()
        // RLS will ensure only providers can insert (and only their own if logic enforces it, 
        // but the policy 'Providers can insert own services' checks auth.uid() = provider_id.
        // So the body MUST contain provider_id matching the auth user.
        // Or application logic adds it. For security, I should rely on RLS and maybe inject provider_id from auth if not in body?
        // But RLS check `auth.uid() = provider_id` requires `provider_id` to be in the row being inserted.

        // To be safe, we can try to extract user and force provider_id.
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const payload = { ...body, provider_id: user.id }

        const { data, error } = await supabase.from('services').insert(payload).select()

        if (error) return NextResponse.json({ error: error.message }, { status: 500 })
        return NextResponse.json(data)
    } catch (err) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
}
