'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

type NavigationVariant = 'light' | 'glass'

interface NavigationProps {
  variant?: NavigationVariant
}

export default function Navigation({ variant = 'light' }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const isGlass = variant === 'glass'

  const linkBase = isGlass
    ? 'text-slate-200 hover:text-white'
    : 'text-gray-700 hover:text-green-600'

  const ctaPrimary = isGlass
    ? 'bg-pink-500/80 text-white hover:bg-pink-500'
    : 'bg-green-600 text-white hover:bg-green-700'

  const ctaSecondary = isGlass
    ? 'bg-slate-900/80 text-white hover:bg-slate-900'
    : 'bg-gray-800 text-white hover:bg-gray-900'

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-colors duration-300 backdrop-blur',
        isGlass ? 'bg-white/5 border-white/10 text-slate-100' : 'bg-white border-gray-100 text-gray-900'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link 
              href="/who-we-are" 
              className={cn(linkBase, 'px-3 py-2 rounded-full text-sm font-medium transition-colors')}
            >
              WHO WE ARE
            </Link>
            <Link 
              href="/our-features" 
              className={cn(linkBase, 'px-3 py-2 rounded-full text-sm font-medium transition-colors')}
            >
              OUR FEATURES
            </Link>
            <Link 
              href="/our-vision" 
              className={cn(linkBase, 'px-3 py-2 rounded-full text-sm font-medium transition-colors')}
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
              className={cn(linkBase, 'px-4 py-2 text-sm font-medium transition-colors')}
            >
              LOGIN
            </Link>
            <Link 
              href="/sign-up"
              className={cn('px-6 py-2 rounded-full text-sm font-medium transition-colors shadow-sm', ctaPrimary)}
            >
              SIGN-UP
            </Link>
            <Link 
              href="/contact-us"
              className={cn('px-6 py-2 rounded-full text-sm font-medium transition-colors shadow-sm', ctaSecondary)}
            >
              CONTACT US
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={cn(linkBase, 'focus:outline-none')}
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
            <div
              className={cn(
                'space-y-1 px-2 pt-2 pb-3 sm:px-3 border-t',
                isGlass ? 'bg-slate-900/80 border-white/10 text-slate-100' : 'bg-white border-gray-100 text-gray-700'
              )}
            >
              <Link 
                href="/who-we-are"
                className={cn(linkBase, 'block px-3 py-2 text-base font-medium')}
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
                  className={cn(linkBase, 'block px-3 py-2 text-base font-medium')}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  LOGIN
                </Link>
                <Link 
                  href="/sign-up"
                  className={cn('block px-3 py-2 mx-3 mt-2 rounded-full text-base font-medium text-center transition-colors', ctaPrimary)}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  SIGN-UP
                </Link>
                <Link 
                  href="/contact-us"
                  className={cn('block px-3 py-2 mx-3 mt-2 rounded-full text-base font-medium text-center transition-colors', ctaSecondary)}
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