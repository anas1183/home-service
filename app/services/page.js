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

    let { data: services, error } = await dbQuery
    const { data: categories } = await supabase.from('service_categories').select('*')



    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-10">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Our Services</h1>
                        <p className="mt-2 text-lg text-gray-600">Find the perfect professional for your home needs.</p>
                    </div>
                    <form className="mt-6 md:mt-0 flex gap-2 w-full md:w-auto">
                        <input
                            name="q"
                            defaultValue={query}
                            placeholder="Search..."
                            className="w-full md:w-64 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none shadow-sm"
                        />
                        {categoryId && <input type="hidden" name="category" value={categoryId} />}
                        <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-all shadow-md font-medium">Search</button>
                    </form>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar Filters */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-4">
                            <h3 className="font-bold text-gray-900 mb-4 text-lg">Categories</h3>
                            <div className="flex flex-col space-y-2">
                                <Link
                                    href="/services"
                                    className={`text-sm px-3 py-2 rounded-md transition-colors ${!categoryId ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    All Categories
                                </Link>
                                {categories?.map(cat => (
                                    <Link
                                        key={cat.id}
                                        href={`/services?category=${cat.id}`}
                                        className={`text-sm px-3 py-2 rounded-md transition-colors ${categoryId === cat.id ? 'bg-primary/10 text-primary font-bold' : 'text-gray-600 hover:bg-gray-50'}`}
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
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {services.map(service => (
                                    <ServiceCard key={service.id} service={service} />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 text-gray-500 bg-white rounded-xl shadow-sm border border-gray-100">
                                <p className="text-lg">No services found matching your criteria.</p>
                                <Link href="/services" className="text-primary mt-2 inline-block font-medium hover:underline">Clear filters</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
