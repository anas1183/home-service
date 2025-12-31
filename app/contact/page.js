import ContactForm from '@/components/ContactForm'

export default function ContactPage() {
    return (
        <div className="bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Contact Us
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Have questions? We are here to help.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <ContactForm />
            </div>
        </div>
    )
}
