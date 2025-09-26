import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Link from 'next/link'

export default function Home() {
  const pages = [
    {
      title: 'Who We Are',
      href: '/who-we-are',
      description: 'Learn about our mission, team, and the story behind Grow Your Need.',
      icon: '👥',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      title: 'Our Vision',
      href: '/our-vision',
      description: 'Discover our goals and vision for the future of education.',
      icon: '🎯',
      color: 'from-purple-500 to-pink-500'
    },
    {
      title: 'Our Features',
      href: '/our-features',
      description: 'Explore the powerful tools and capabilities we offer.',
      icon: '⚡',
      color: 'from-green-500 to-blue-500'
    },
    {
      title: 'Login',
      href: '/login',
      description: 'Access your account and continue your learning journey.',
      icon: '🔐',
      color: 'from-indigo-500 to-blue-500'
    },
    {
      title: 'Sign Up',
      href: '/sign-up',
      description: 'Join our community and start growing your potential.',
      icon: '📝',
      color: 'from-green-500 to-teal-500'
    },
    {
      title: 'State Management Demo',
      href: '/state-demo',
      description: 'Explore our advanced state management with React Query + Zustand.',
      icon: '🔄',
      color: 'from-violet-500 to-purple-500'
    },
    {
      title: 'Auth & Security Demo',
      href: '/auth-demo',
      description: 'Complete authentication system with role-based access control.',
      icon: '🔐',
      color: 'from-red-500 to-pink-500'
    },
    {
      title: 'Contact Us',
      href: '/contact-us',
      description: 'Get in touch with our support team and learn more.',
      icon: '📞',
      color: 'from-orange-500 to-red-500'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Navigation />
      
      <main className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-6">
            🚀 Welcome to Grow Your Need
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Grow Your Need
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Empowering learners through innovative educational technology. 
            Discover personalized learning experiences that adapt to your unique needs and goals.
          </p>
        </div>

        {/* Pages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {pages.map((page, index) => (
            <Link 
              key={index}
              href={page.href}
              className="group relative"
            >
              <div className="relative overflow-hidden rounded-2xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-1">
                <div className={`absolute inset-0 bg-gradient-to-br ${page.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                
                <div className="relative p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-4xl">{page.icon}</div>
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${page.color} opacity-20`}></div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {page.title}
                  </h3>
                  
                  <p className="text-gray-600 leading-relaxed">
                    {page.description}
                  </p>
                  
                  <div className="mt-6 flex items-center text-blue-600 font-medium group-hover:gap-2 transition-all">
                    <span>Learn more</span>
                    <svg 
                      className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-20">
          <div className="bg-white rounded-3xl shadow-xl p-12 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Ready to Start Your Journey?
            </h2>
            
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of learners who have transformed their educational experience 
              with our innovative platform.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/sign-up"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-full hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
              >
                Get Started Free
                <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              
              <Link 
                href="/our-features"
                className="inline-flex items-center px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-full hover:border-blue-500 hover:text-blue-600 transition-all"
              >
                Explore Features
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}