'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/utils/supabase'
import { PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline'

export default function ProviderDashboard({ user }) {
    const [services, setServices] = useState([])
    const [bookings, setBookings] = useState([])
    const [categories, setCategories] = useState([])
    const [showAddService, setShowAddService] = useState(false)
    const [adding, setAdding] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [newService, setNewService] = useState({ name: '', description: '', price: '', duration: '', category_id: '', city: '' })

    const fetchData = async () => {
        const { data: myServices } = await supabase.from('services').select('*, service_categories(name)').eq('provider_id', user.id)

        if (myServices && myServices.length > 0) {
            setServices(myServices)
        } else {
            setServices([])
        }
        // DEBUGGING: Simplified query to check if bookings exist at all
        const { data: myBookings, error } = await supabase
            .from('bookings')
            .select('*, customer:users!customer_id(*), service:services(*)')
            .eq('provider_id', user.id)
            .order('created_at', { ascending: false })

        if (error) {
            console.error("Booking Fetch Error:", error)
            alert("Error fetching bookings: " + error.message)
        }

        if (myBookings && myBookings.length > 0) {
            setBookings(myBookings)
        } else {
            setBookings([])
        }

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

        let error
        if (editingId) {
            const { error: updateError } = await supabase.from('services').update(payload).eq('id', editingId)
            error = updateError
        } else {
            const { error: insertError } = await supabase.from('services').insert(payload)
            error = insertError
        }

        if (!error) {
            setShowAddService(false)
            setNewService({ name: '', description: '', price: '', duration: '', category_id: '', city: '' })
            setEditingId(null)
            fetchData()
        } else {
            alert('Error saving service: ' + error.message)
        }
        setAdding(false)
    }

    const handleEditService = (service) => {
        setNewService({
            name: service.name,
            description: service.description,
            price: service.price,
            duration: service.duration,
            category_id: service.category_id,
            city: service.city || ''
        })
        setEditingId(service.id)
        setShowAddService(true)
        // window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleDeleteService = async (id) => {
        if (!window.confirm('Are you sure you want to delete this service?')) return
        const { error } = await supabase.from('services').delete().eq('id', id)
        if (error) {
            alert('Error deleting service')
        } else {
            fetchData()
        }
    }

    const updateBookingStatus = async (id, status) => {
        const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
        if (error) {
            alert('Error updating status')
        } else {
            fetchData()
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">

                {/* Booking Requests */}
                <section>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Booking Requests</h2>
                    {bookings.length === 0 ? (
                        <div className="bg-white shadow-sm border border-gray-100 rounded-xl p-8 text-center text-gray-500">
                            No bookings yet.
                        </div>
                    ) : (
                        <div className="bg-white shadow-sm border border-gray-100 rounded-xl overflow-hidden">
                            <ul className="divide-y divide-gray-100">
                                {bookings.map((booking) => (
                                    <li key={booking.id} className="p-6 hover:bg-gray-50 transition-colors duration-150">
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">{booking.service?.name}</h3>
                                                <div className="mt-2 space-y-1">
                                                    <p className="text-sm text-gray-600 flex items-center">
                                                        <span className="font-medium mr-2">Customer:</span> {booking.customer?.name} ({booking.customer?.phone})
                                                    </p>
                                                    <p className="text-sm text-gray-600 flex items-center">
                                                        <span className="font-medium mr-2">Date:</span> {booking.booking_date} at {booking.booking_time}
                                                    </p>
                                                    <p className="text-sm text-gray-600 flex items-center">
                                                        <span className="font-medium mr-2">Address:</span> {booking.address}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-start sm:items-end space-y-3">
                                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                    booking.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                                                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                            'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {booking.status ? booking.status.charAt(0).toUpperCase() + booking.status.slice(1) : 'Pending'}
                                                </span>
                                                {booking.status === 'pending' && (
                                                    <div className="flex space-x-2">
                                                        <button onClick={() => updateBookingStatus(booking.id, 'confirmed')} className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-green-700 transition-colors shadow-sm">Accept</button>
                                                        <button onClick={() => updateBookingStatus(booking.id, 'cancelled')} className="bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-red-700 transition-colors shadow-sm">Reject</button>
                                                    </div>
                                                )}
                                                {booking.status === 'confirmed' && (
                                                    <button onClick={() => updateBookingStatus(booking.id, 'completed')} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors shadow-sm">Mark Completed</button>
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
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Services</h2>
                        <button onClick={() => setShowAddService(!showAddService)} className="bg-primary text-white px-5 py-2.5 rounded-lg hover:bg-purple-700 transition-all shadow-md font-medium text-sm flex items-center">
                            {showAddService ? 'Cancel' : (
                                <>
                                    <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                    Add New Service
                                </>
                            )}
                        </button>
                    </div>

                    {showAddService && (
                        <div className="bg-white p-8 rounded-xl mb-8 border border-gray-100 shadow-sm">
                            <h3 className="text-xl font-bold mb-6 text-gray-800">{editingId ? 'Edit Service' : 'Add a New Service'}</h3>
                            <form onSubmit={handleCreateService} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Service Name</label>
                                        <input required placeholder="e.g. Home Cleaning" className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-gray-900" value={newService.name} onChange={e => setNewService({ ...newService, name: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Category</label>
                                        <select required className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all bg-white text-gray-900" value={newService.category_id} onChange={e => setNewService({ ...newService, category_id: e.target.value })}>
                                            <option value="">Select Category</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Price ($)</label>
                                        <input required placeholder="0.00" type="number" className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-gray-900" value={newService.price} onChange={e => setNewService({ ...newService, price: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Duration</label>
                                        <input required placeholder="e.g. 2 hours" className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-gray-900" value={newService.duration} onChange={e => setNewService({ ...newService, duration: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">City</label>
                                        <select required className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-gray-900 bg-white" value={newService.city || ''} onChange={e => setNewService({ ...newService, city: e.target.value })}>
                                            <option value="">Select City</option>
                                            <option value="Karachi">Karachi</option>
                                            <option value="Lahore">Lahore</option>
                                            <option value="Islamabad">Islamabad</option>
                                            <option value="Rawalpindi">Rawalpindi</option>
                                            <option value="Faisalabad">Faisalabad</option>
                                            <option value="Multan">Multan</option>
                                            <option value="Peshawar">Peshawar</option>
                                            <option value="Quetta">Quetta</option>
                                            <option value="Sialkot">Sialkot</option>
                                            <option value="Gujranwala">Gujranwala</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-700">Service Image</label>
                                        <input type="file" accept="image/*" className="w-full border border-gray-300 p-2 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-primary hover:file:bg-purple-100" onChange={async (e) => {
                                            const file = e.target.files[0]
                                            if (!file) return

                                            // Upload logic would go here. For now we assume a bucket 'services' exists or we just store the file object if we were using FormData (but we are using JSON insert).
                                            // Since we can't easily set up storage buckets from here without admin, for this demo we'll use a placeholder or try to upload.
                                            // Let's assume we just want the UI field for now as requested.

                                            const fileExt = file.name.split('.').pop()
                                            const fileName = `${Math.random()}.${fileExt}`
                                            const filePath = `${fileName}`

                                            const { error: uploadError } = await supabase.storage.from('services').upload(filePath, file)
                                            if (uploadError) {
                                                alert('Error uploading image: ' + uploadError.message + ' (Ensure "services" bucket exists and is public)')
                                            } else {
                                                const { data: { publicUrl } } = supabase.storage.from('services').getPublicUrl(filePath)
                                                setNewService({ ...newService, image_url: publicUrl })
                                                alert('Image uploaded successfully!')
                                            }
                                        }} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-700">Description</label>
                                    <textarea required placeholder="Describe your service..." className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-gray-900" rows="4" value={newService.description} onChange={e => setNewService({ ...newService, description: e.target.value })} />
                                </div>
                                <div className="flex justify-end">
                                    <button disabled={adding} type="submit" className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium shadow-md transition-colors">
                                        {adding ? 'Saving...' : (editingId ? 'Update Service' : 'Create Service')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.length === 0 ? (
                            <div className="col-span-full text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <p className="text-gray-500">You haven't added any services yet.</p>
                                <button onClick={() => setShowAddService(true)} className="text-primary font-medium mt-2 hover:underline">Create your first service</button>
                            </div>
                        ) : (
                            services.map(service => (
                                <div key={service.id} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200 relative">
                                    <div className="absolute top-4 right-4 flex space-x-2">
                                        <button onClick={() => handleEditService(service)} className="text-gray-400 hover:text-blue-600 transition-colors p-1" title="Edit">
                                            <PencilSquareIcon className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleDeleteService(service.id)} className="text-gray-400 hover:text-red-600 transition-colors p-1" title="Delete">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-start mb-4 pr-16">
                                        <div>
                                            <span className="inline-block px-2 py-1 text-xs font-semibold tracking-wide text-primary bg-purple-50 rounded-md mb-2">
                                                {service.service_categories?.name || 'Service'}
                                            </span>
                                            <h3 className="font-bold text-xl text-gray-900">{service.name}</h3>
                                            {/* Display City if available */}
                                            {service.city && <p className="text-xs text-gray-500 mt-1">{service.city}</p>}
                                        </div>
                                        <span className="text-lg font-bold text-gray-900">PKR {service.price}</span>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-6 line-clamp-3 leading-relaxed">{service.description}</p>
                                    <div className="flex items-center text-sm text-gray-500 border-t pt-4">
                                        <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {service.duration}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    )
}
