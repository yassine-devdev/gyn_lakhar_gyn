'use client'

import Link from 'next/link'

// Metadata is not available in client components
// export const metadata: Metadata = {
//   title: 'Page Not Found | GYN - Grow Your Need',
//   description: 'The page you are looking for could not be found. Return to GYN educational platform.',
// }

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <div className="text-9xl font-bold text-blue-600 mb-4">404</div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Page Not Found</h1>
          <p className="text-xl text-gray-600 mb-8">
            Oops! The page you&apos;re looking for doesn&apos;t exist. It might have been moved, deleted, 
            or you entered the wrong URL.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">What you can do:</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Explore GYN</h3>
              <div className="space-y-2">
                <Link 
                  href="/" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → Go to Homepage
                </Link>
                <Link 
                  href="/who-we-are" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → About Us
                </Link>
                <Link 
                  href="/our-features" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → Our Features
                </Link>
                <Link 
                  href="/contact-us" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → Contact Us
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Get Started</h3>
              <div className="space-y-2">
                <Link 
                  href="/sign-up" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → Create Account
                </Link>
                <Link 
                  href="/login" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → Login
                </Link>
                <Link 
                  href="/our-vision" 
                  className="block text-blue-600 hover:text-blue-800 transition-colors"
                >
                  → Our Vision
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Return Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="px-8 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
          >
            Go Back
          </button>
        </div>

        <div className="mt-8 text-sm text-gray-500">
          <p>
            If you believe this is an error, please{' '}
            <Link href="/contact-us" className="text-blue-600 hover:text-blue-800">
              contact our support team
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  )
}