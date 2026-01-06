'use client'
import { useEffect, useState, Suspense } from 'react'
import { supabase } from '@/utils/supabase'
import { useRouter, useSearchParams } from 'next/navigation'

function BookingForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const serviceId = searchParams.get('serviceId')
    const [service, setService] = useState(null)
    const [user, setUser] = useState(null)
    const [formData, setFormData] = useState({ booking_date: '', booking_time: '', address: '', phone: '' })
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (!serviceId) {
            router.push('/services')
            return
        }

        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/auth/login?returnUrl=/booking?serviceId=' + serviceId)
                return
            }
            setUser(user)

            const { data: serviceData } = await supabase.from('services').select('*').eq('id', serviceId).single()
            if (serviceData) {
                setService(serviceData)
            } else {
                alert('Service not found')
                router.push('/services')
            }
            setLoading(false)
        }
        init()
    }, [serviceId, router])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)

        const payload = {
            service_id: service.id,
            customer_id: user.id,
            provider_id: service.provider_id,
            ...formData,
            status: 'pending'
        }

        const { error } = await supabase.from('bookings').insert(payload)
        if (error) {
            alert('Error: ' + error.message)
            setSubmitting(false)
        } else {
            router.push('/dashboard')
        }
    }

    if (loading) return <div>Loading...</div>
    if (!service) return null

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Confirm Booking</h1>

                <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                    {/* Service Image */}
                    <div className="h-64 w-full bg-gray-200">
                        {service.image_url ? (
                            <img
                                src={service.image_url}
                                alt={service.name}
                                className="w-full h-full object-center object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">No Service Image</div>
                        )}
                    </div>
                    <div className="px-4 py-5 sm:px-6">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Service Details</h3>
                    </div>
                    <div className="border-t border-gray-200">
                        <dl>
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Service Name</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{service.name}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Price</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">PKR {service.price}</dd>
                            </div>
                            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">City</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{service.city || 'Not specified'}</dd>
                            </div>
                            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                                <dt className="text-sm font-medium text-gray-500">Duration</dt>
                                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{service.duration} Hours</dd>
                            </div>
                        </dl>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="bg-white shadow sm:rounded-lg p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date</label>
                            <input type="date" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary focus:border-primary sm:text-sm text-gray-900"
                                value={formData.booking_date} onChange={e => setFormData({ ...formData, booking_date: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Time</label>
                            <input type="time" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary focus:border-primary sm:text-sm text-gray-900"
                                value={formData.booking_time} onChange={e => setFormData({ ...formData, booking_time: e.target.value })}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Address</label>
                        <textarea required rows="3" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary focus:border-primary sm:text-sm text-gray-900"
                            value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                        <input type="tel" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-primary focus:border-primary sm:text-sm text-gray-900"
                            value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        />
                    </div>

                    <div className="flex justify-end">
                        <button type="submit" disabled={submitting} className="bg-primary text-white px-8 py-3 rounded-md hover:bg-purple-700 font-bold shadow-lg transform transition hover:scale-105 disabled:opacity-50">
                            {submitting ? 'Processing...' : 'Confirm Booking'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function BookingPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <BookingForm />
        </Suspense>
    )
}
