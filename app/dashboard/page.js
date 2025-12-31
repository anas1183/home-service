'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'
import { useRouter } from 'next/navigation'
import CustomerDashboard from '@/components/dashboard/CustomerDashboard'
import ProviderDashboard from '@/components/dashboard/ProviderDashboard'
import AdminDashboard from '@/components/dashboard/AdminDashboard'

export default function Dashboard() {
    const router = useRouter()
    const [user, setUser] = useState(null)
    const [role, setRole] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/auth/login')
                return
            }
            setUser(user)

            // Fetch role from users table
            const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single()
            if (profile) setRole(profile.role)
            else {
                // Fallback if user profile doesn't exist yet (should trigger on creation but safe to check)
                setRole('customer')
            }
            setLoading(false)
        }
        checkUser()
    }, [])

    if (loading) return (
        <div className="flex justify-center items-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    )

    if (role === 'admin') return <AdminDashboard user={user} />
    if (role === 'provider') return <ProviderDashboard user={user} />
    return <CustomerDashboard user={user} />
}
