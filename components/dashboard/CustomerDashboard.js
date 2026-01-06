'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'

export default function CustomerDashboard({ user }) {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchBookings = async () => {
            // Fetch bookings with related info
            const { data, error } = await supabase
                .from('bookings')
                .select(`
            *,
            service:services(name, price, image_url),
            provider:users!provider_id(name, email)
        `)
                .order('booking_date', { ascending: true })

            if (data && data.length > 0) {
                setBookings(data)
            } else {
                setBookings([])
            }
            setLoading(false)
        }
        fetchBookings()
    }, [])

    if (loading) return (
        <div className="flex justify-center items-center min-h-screen bg-gray-50">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
    )

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-10 tracking-tight">My Bookings</h1>

                {bookings.length === 0 ? (
                    <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-12 text-center">
                        <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                            <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <p className="text-lg font-medium text-gray-900 mb-2">No bookings yet</p>
                        <p className="text-gray-500 mb-6">Get started by exploring our professional services.</p>
                        <a href="/services" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                            Browse Services
                        </a>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {bookings.map((booking) => (
                            <div key={booking.id} className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
                                <div className="p-6 sm:flex sm:items-center sm:justify-between">
                                    <div className="flex items-center">
                                        <div className="h-16 w-16 flex-shrink-0">
                                            {booking.service?.image_url ? (
                                                <img
                                                    className="h-16 w-16 rounded-lg object-cover"
                                                    src={booking.service.image_url}
                                                    alt={booking.service.name}
                                                />
                                            ) : (
                                                <div className="h-16 w-16 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                                                    <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </div>
                                            )}
                                        </div>
                                        <div className="ml-4">
                                            <h3 className="text-lg font-bold text-gray-900">
                                                {booking.service?.name || 'Service'}
                                            </h3>
                                            <div className="mt-1 flex items-center text-sm text-gray-500">
                                                <svg className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                </svg>
                                                {booking.provider?.name || 'Provider'}
                                            </div>
                                            <div className="mt-1 flex items-center text-sm text-gray-500">
                                                <svg className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                {booking.booking_date} at {booking.booking_time}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 sm:mt-0 flex flex-col items-end">
                                        <p className="text-xl font-bold text-primary mb-2">
                                            PKR {booking.service?.price}
                                        </p>
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                            booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                                booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
