'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link 
              href="/who-we-are" 
              className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-full text-sm font-medium transition-colors"
            >
              WHO WE ARE
            </Link>
            <Link 
              href="/our-features" 
              className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-full text-sm font-medium transition-colors"
            >
              OUR FEATURES
            </Link>
            <Link 
              href="/our-vision" 
              className="text-gray-700 hover:text-green-600 px-3 py-2 rounded-full text-sm font-medium transition-colors"
            >
              OUR VISION
            </Link>
          </nav>

          {/* Logo - Center */}
          <div className="flex-shrink-0">
            <Link href="/">
              <Image
                src="/log.png"
                alt="Grow Your Need"
                width={80}
                height={80}
                className="h-16 w-auto"
                priority
              />
            </Link>
          </div>

          {/* Right CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <Link 
              href="/login"
              className="text-gray-700 hover:text-green-600 px-4 py-2 text-sm font-medium transition-colors"
            >
              LOGIN
            </Link>
            <Link 
              href="/sign-up"
              className="bg-green-600 text-white hover:bg-green-700 px-6 py-2 rounded-full text-sm font-medium transition-colors"
            >
              SIGN-UP
            </Link>
            <Link 
              href="/contact-us"
              className="bg-gray-800 text-white hover:bg-gray-900 px-6 py-2 rounded-full text-sm font-medium transition-colors"
            >
              CONTACT US
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-700 hover:text-green-600 focus:outline-none focus:text-green-600"
              aria-label="Toggle mobile menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              <Link 
                href="/who-we-are"
                className="text-gray-700 hover:text-green-600 block px-3 py-2 text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                WHO WE ARE
              </Link>
              <Link 
                href="/our-features"
                className="text-gray-700 hover:text-green-600 block px-3 py-2 text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                OUR FEATURES
              </Link>
              <Link 
                href="/our-vision"
                className="text-gray-700 hover:text-green-600 block px-3 py-2 text-base font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                OUR VISION
              </Link>
              <div className="border-t pt-2">
                <Link 
                  href="/login"
                  className="text-gray-700 hover:text-green-600 block px-3 py-2 text-base font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  LOGIN
                </Link>
                <Link 
                  href="/sign-up"
                  className="bg-green-600 text-white hover:bg-green-700 block px-3 py-2 mx-3 mt-2 rounded-full text-base font-medium text-center"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  SIGN-UP
                </Link>
                <Link 
                  href="/contact-us"
                  className="bg-gray-800 text-white hover:bg-gray-900 block px-3 py-2 mx-3 mt-2 rounded-full text-base font-medium text-center"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  CONTACT US
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}