export default function Footer() {
    return (
        <footer className="bg-gray-100 border-t border-gray-200 mt-auto">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    <div className="text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} HomeService Code. All rights reserved.
                    </div>
                    <div className="flex space-x-6">
                        {/* Social links or other info */}
                        <span className="text-gray-400">Made with ❤️ for You</span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
