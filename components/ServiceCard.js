'use client'
import Link from 'next/link'

export default function ServiceCard({ service }) {
    return (
        <div className="group relative bg-white border border-gray-200 rounded-lg flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-48 bg-gray-200 group-hover:opacity-75 w-full">
                {service.image_url ? (
                    <img
                        src={service.image_url}
                        alt={service.name}
                        className="w-full h-full object-center object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">No Image</div>
                )}
            </div>
            <div className="flex-1 p-4 flex flex-col">
                <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                        {service.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">{service.description}</p>
                </div>
                <div className="mt-4">
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-lg font-bold text-primary">PKR {service.price}</p>
                        <p className="text-sm text-gray-500">{service.duration}</p>
                    </div>
                    <Link href={`/booking?serviceId=${service.id}`} className="w-full block text-center bg-primary border border-transparent rounded-md py-2 px-4 text-sm font-medium text-white hover:bg-purple-700 transition-colors">
                        Book Now
                    </Link>
                </div>
            </div>
        </div>
    )
}
