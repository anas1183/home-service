'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'

export default function ProviderDashboard({ user }) {
    const [services, setServices] = useState([])
    const [bookings, setBookings] = useState([])
    const [categories, setCategories] = useState([])
    const [showAddService, setShowAddService] = useState(false)
    const [adding, setAdding] = useState(false)
    const [newService, setNewService] = useState({ name: '', description: '', price: '', duration: '', category_id: '' })

    const fetchData = async () => {
        const { data: myServices } = await supabase.from('services').select('*, service_categories(name)').eq('provider_id', user.id)
        if (myServices) setServices(myServices)

        const { data: myBookings } = await supabase
            .from('bookings')
            .select('*, customer:users!customer_id(name, email, phone), service:services(name)')
            .order('created_at', { ascending: false })
        if (myBookings) setBookings(myBookings)

        const { data: cats } = await supabase.from('service_categories').select('*')
        if (cats) setCategories(cats)
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleCreateService = async (e) => {
        e.preventDefault()
        setAdding(true)
        const payload = { ...newService, provider_id: user.id }
        const { error } = await supabase.from('services').insert(payload)
        if (!error) {
            setShowAddService(false)
            setNewService({ name: '', description: '', price: '', duration: '', category_id: '' })
            fetchData()
        } else {
            alert('Error adding service')
        }
        setAdding(false)
    }

    const updateBookingStatus = async (id, status) => {
        const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
        if (!error) fetchData()
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">

            {/* Booking Requests */}
            <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Booking Requests</h2>
                {bookings.length === 0 ? (
                    <p className="text-gray-500">No bookings yet.</p>
                ) : (
                    <div className="bg-white shadow overflow-hidden sm:rounded-md">
                        <ul className="divide-y divide-gray-200">
                            {bookings.map((booking) => (
                                <li key={booking.id} className="p-4">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <h3 className="text-lg font-medium">{booking.service?.name}</h3>
                                            <p className="text-sm text-gray-500">Customer: {booking.customer?.name} ({booking.customer?.phone})</p>
                                            <p className="text-sm text-gray-500">Date: {booking.booking_date} {booking.booking_time}</p>
                                            <p className="text-sm text-gray-500">Address: {booking.address}</p>
                                        </div>
                                        <div className="flex flex-col items-end space-y-2">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                                    booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {booking.status}
                                            </span>
                                            {booking.status === 'pending' && (
                                                <div className="flex space-x-2">
                                                    <button onClick={() => updateBookingStatus(booking.id, 'confirmed')} className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">Accept</button>
                                                    <button onClick={() => updateBookingStatus(booking.id, 'cancelled')} className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">Reject</button>
                                                </div>
                                            )}
                                            {booking.status === 'confirmed' && (
                                                <button onClick={() => updateBookingStatus(booking.id, 'completed')} className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">Mark Completed</button>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </section>

            {/* My Services */}
            <section>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">My Services</h2>
                    <button onClick={() => setShowAddService(!showAddService)} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-purple-700">
                        {showAddService ? 'Cancel' : 'Add New Service'}
                    </button>
                </div>

                {showAddService && (
                    <div className="bg-gray-50 p-6 rounded-lg mb-6 border border-gray-200">
                        <h3 className="text-lg font-medium mb-4">Add a Service</h3>
                        <form onSubmit={handleCreateService} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <input required placeholder="Service Name" className="border p-2 rounded" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} />
                                <select required className="border p-2 rounded" value={newService.category_id} onChange={e => setNewService({ ...newService, category_id: e.target.value })}>
                                    <option value="">Select Category</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <input required placeholder="Price ($)" type="number" className="border p-2 rounded" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} />
                                <input required placeholder="Duration (e.g. 1 hour)" className="border p-2 rounded" value={newService.duration} onChange={e => setNewService({ ...newService, duration: e.target.value })} />
                            </div>
                            <textarea required placeholder="Description" className="w-full border p-2 rounded" rows="3" value={newService.description} onChange={e => setNewService({ ...newService, description: e.target.value })} />
                            <button disabled={adding} type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 disabled:opacity-50">Save Service</button>
                        </form>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map(service => (
                        <div key={service.id} className="bg-white border rounded-lg p-4 shadow-sm">
                            <h3 className="font-bold text-lg">{service.name}</h3>
                            <p className="text-sm text-gray-500 mb-2">{service.service_categories?.name}</p>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">{service.description}</p>
                            <div className="flex justify-between font-medium">
                                <span>${service.price}</span>
                                <span>{service.duration}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
