'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'

export default function AdminDashboard({ user }) {
    const [stats, setStats] = useState({ users: 0, providers: 0, services: 0, bookings: 0 })
    const [view, setView] = useState('stats') // 'stats', 'users', 'services'
    const [dataList, setDataList] = useState([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchStats()
    }, [])

    const fetchStats = async () => {
        const { count: users } = await supabase.from('users').select('*', { count: 'exact', head: true })
        const { count: providers } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'provider')
        const { count: services } = await supabase.from('services').select('*', { count: 'exact', head: true })
        const { count: bookings } = await supabase.from('bookings').select('*', { count: 'exact', head: true })
        setStats({ users: users || 0, providers: providers || 0, services: services || 0, bookings: bookings || 0 })
    }

    const loadUsers = async () => {
        setLoading(true)
        setView('users')
        const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false })
        setDataList(data || [])
        setLoading(false)
    }

    const loadServices = async () => {
        setLoading(true)
        setView('services')
        const { data } = await supabase.from('services').select('*, users(name)').order('created_at', { ascending: false })
        // Note: Assuming foreign key relation link, if not, simple select is fine
        setDataList(data || [])
        setLoading(false)
    }

    const handleDeleteService = async (id) => {
        if (!confirm('Are you sure you want to delete this service?')) return
        const { error } = await supabase.from('services').delete().eq('id', id)
        if (error) alert('Error: ' + error.message)
        else {
            alert('Service deleted')
            loadServices()
            fetchStats()
        }
    }

    const handleUpdateRole = async (userId, newRole) => {
        if (!confirm(`Promote user to ${newRole}?`)) return
        const { error } = await supabase.from('users').update({ role: newRole }).eq('id', userId)
        if (error) alert('Error: ' + error.message)
        else {
            alert('User role updated')
            loadUsers()
            fetchStats()
        }
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold mb-8 text-gray-900">Admin Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div onClick={fetchStats} className="bg-white p-6 rounded-lg shadow border-l-4 border-primary cursor-pointer hover:bg-gray-50 transition">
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
                    <button onClick={loadUsers} className={`px-4 py-2 rounded font-medium transition ${view === 'users' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>
                        Manage Users
                    </button>
                    <button onClick={loadServices} className={`px-4 py-2 rounded font-medium transition ${view === 'services' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>
                        Review Services
                    </button>
                    {view !== 'stats' && (
                        <button onClick={() => setView('stats')} className="text-gray-500 hover:text-gray-700 underline px-4 py-2">
                            Close View
                        </button>
                    )}
                </div>
            </div>

            {/* Content Area */}
            {view === 'users' && (
                <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">User List</h3>
                    </div>
                    <div className="border-t border-gray-200 overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {dataList.map((u) => (
                                    <tr key={u.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{u.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{u.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                ${u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'provider' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 space-x-2">
                                            {u.role !== 'admin' && (
                                                <button onClick={() => handleUpdateRole(u.id, 'admin')} className="text-indigo-600 hover:text-indigo-900">Make Admin</button>
                                            )}
                                            {u.role === 'customer' && (
                                                <button onClick={() => handleUpdateRole(u.id, 'provider')} className="text-blue-600 hover:text-blue-900 ml-4">Make Provider</button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {view === 'services' && (
                <div className="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Service List</h3>
                    </div>
                    <div className="border-t border-gray-200 overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {dataList.map((s) => (
                                    <tr key={s.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            <div className="flex items-center">
                                                {s.image_url && <img className="h-8 w-8 rounded-full mr-3 object-cover" src={s.image_url} alt="" />}
                                                {s.name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">PKR {s.price}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button onClick={() => handleDeleteService(s.id)} className="text-red-600 hover:text-red-900">Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

        </div>
    )
}
