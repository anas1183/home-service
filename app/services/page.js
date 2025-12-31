import { supabase } from '@/utils/supabase'
import ServiceCard from '@/components/ServiceCard'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function ServicesPage(props) {
    const searchParams = await props.searchParams
    const query = searchParams.q || ''
    const categoryId = searchParams.category || ''

    let dbQuery = supabase.from('services').select('*')

    if (query) {
        dbQuery = dbQuery.ilike('name', `%${query}%`)
    }
    if (categoryId) {
        dbQuery = dbQuery.eq('category_id', categoryId)
    }

    const { data: services, error } = await dbQuery
    const { data: categories } = await supabase.from('service_categories').select('*')

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Our Services</h1>
                <form className="mt-4 md:mt-0 flex gap-2">
                    <input
                        name="q"
                        defaultValue={query}
                        placeholder="Search services..."
                        className="border border-gray-300 rounded-md px-4 py-2 focus:ring-primary focus:border-primary outline-none"
                    />
                    {categoryId && <input type="hidden" name="category" value={categoryId} />}
                    <button type="submit" className="bg-primary text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors">Search</button>
                </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Sidebar Filters */}
                <div className="lg:col-span-1 space-y-6">
                    <div>
                        <h3 className="font-semibold text-gray-900 mb-4">Categories</h3>
                        <div className="flex flex-col space-y-2">
                            <Link
                                href="/services"
                                className={`text-sm px-2 py-1 rounded-md ${!categoryId ? 'bg-purple-50 text-primary font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                            >
                                All Categories
                            </Link>
                            {categories?.map(cat => (
                                <Link
                                    key={cat.id}
                                    href={`/services?category=${cat.id}`}
                                    className={`text-sm px-2 py-1 rounded-md ${categoryId === cat.id ? 'bg-purple-50 text-primary font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    {cat.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Grid */}
                <div className="lg:col-span-3">
                    {services && services.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {services.map(service => (
                                <ServiceCard key={service.id} service={service} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
                            <p>No services found matching your criteria.</p>
                            <Link href="/services" className="text-primary mt-2 inline-block">Clear filters</Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
