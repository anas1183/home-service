'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'

export default function AdminDashboard({ user }) {
    const [stats, setStats] = useState({ users: 0, providers: 0, services: 0, bookings: 0 })

    useEffect(() => {
        const fetchStats = async () => {
            const { count: users } = await supabase.from('users').select('*', { count: 'exact', head: true })
            const { count: providers } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'provider')
            const { count: services } = await supabase.from('services').select('*', { count: 'exact', head: true })
            const { count: bookings } = await supabase.from('bookings').select('*', { count: 'exact', head: true })

            setStats({ users: users || 0, providers: providers || 0, services: services || 0, bookings: bookings || 0 })
        }
        fetchStats()
    }, [])

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-8 text-gray-900">Admin Dashboard</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-primary">
                    <div className="flex items-center">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-500 truncate">Total Users</p>
                            <p className="mt-1 text-3xl font-semibold text-gray-900">{stats.users}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                    <div className="flex items-center">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-500 truncate">Providers</p>
                            <p className="mt-1 text-3xl font-semibold text-gray-900">{stats.providers}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                    <div className="flex items-center">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-500 truncate">Total Services</p>
                            <p className="mt-1 text-3xl font-semibold text-gray-900">{stats.services}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
                    <div className="flex items-center">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-500 truncate">Bookings</p>
                            <p className="mt-1 text-3xl font-semibold text-gray-900">{stats.bookings}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
                <div className="flex space-x-4">
                    <button className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded">
                        Manage Users
                    </button>
                    <button className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded">
                        Review Services
                    </button>
                </div>
            </div>
        </div>
    )
}
