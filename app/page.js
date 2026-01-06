import { supabase } from '@/utils/supabase'
import Link from 'next/link'

export default async function Home() {
  const { data: services } = await supabase
    .from('services')
    .select('*')
    .limit(3)
    .order('created_at', { ascending: false })

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <svg
              className="hidden lg:block absolute right-0 inset-y-0 h-full w-48 text-white transform translate-x-1/2"
              fill="currentColor"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <polygon points="50,0 100,0 50,100 0,100" />
            </svg>

            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Professional services</span>{' '}
                  <span className="block text-primary xl:inline">at your doorstep</span>
                </h1>
                <p className="mt-3 text-base text-gray-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  Trusted experts for all your home needs. From cleaning to repairs, we have got you covered with verified professionals.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Link href="/services" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary hover:bg-purple-700 md:py-4 md:text-lg transition-colors">
                      Browse Services
                    </Link>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Link href="/auth/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary bg-purple-100 hover:bg-purple-200 md:py-4 md:text-lg transition-colors">
                      Join as Pro
                    </Link>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 bg-gray-100">
          <img
            className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full"
            src="/hero.png"
            alt="Home services"
          />
        </div>
      </div>

      {/* How it works */}
      <div className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Process</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              How it works
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
              Getting things done has never been easier.
            </p>
          </div>

          <div className="mt-10">
            <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-10">
              {[
                {
                  id: 1,
                  title: 'Choose a Service',
                  description: 'Select from our wide range of categories and find the right professional.',
                },
                {
                  id: 2,
                  title: 'Book & Pay',
                  description: 'Select a suitable time slot and provide your address.',
                },
                {
                  id: 3,
                  title: 'Relax',
                  description: 'Sit back while our trusted professional gets the job done.',
                },
              ].map((item) => (
                <div key={item.id} className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-primary text-white text-xl font-bold">
                      {item.id}
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">{item.title}</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">{item.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Popular Services Placeholder */}
      <div className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-8">Popular Services</h2>
          <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 gap-x-6 lg:grid-cols-3 xl:gap-x-8">
            {services && services.length > 0 ? (
              services.map((service) => (
                <div key={service.id} className="group relative border rounded-lg p-4 hover:shadow-lg transition">
                  <div className="w-full min-h-60 bg-gray-200 aspect-w-1 aspect-h-1 rounded-md overflow-hidden group-hover:opacity-75 lg:h-60 lg:aspect-none">
                    {service.image_url ? (
                      <img
                        src={service.image_url}
                        alt={service.name}
                        className="w-full h-full object-center object-cover lg:w-full lg:h-full"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex justify-between">
                    <div>
                      <h3 className="text-sm text-gray-700">
                        <Link href={`/booking?serviceId=${service.id}`}>
                          <span aria-hidden="true" className="absolute inset-0" />
                          {service.name}
                        </Link>
                      </h3>
                      {service.city && <p className="mt-1 text-sm text-gray-500">{service.city}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">PKR {service.price}</p>
                      <p className="text-xs text-gray-500">{service.duration} hrs</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center text-gray-500">No services found.</div>
            )}
          </div>
          <div className="mt-8 text-center">
            <Link href="/services" className="text-primary font-medium hover:text-purple-700">
              View all services &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
