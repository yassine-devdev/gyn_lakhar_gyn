import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'

export default function WhoWeArePage() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-50 to-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Who We Are
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We are passionate educators and technologists dedicated to revolutionizing 
            the educational experience for schools, students, parents, and teachers.
          </p>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">About Us</h2>
              <p className="text-gray-600 mb-6">
                Grow Your Need is a comprehensive educational platform that bridges the gap 
                between traditional learning and modern technology. We believe every student 
                deserves access to quality education and every educator deserves powerful tools 
                to make learning engaging and effective.
              </p>
              <p className="text-gray-600 mb-6">
                Our platform serves as a central hub where schools can manage their entire 
                educational ecosystem, from student enrollment to parent communication, 
                from teacher resources to performance analytics.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">500+</div>
                  <div className="text-gray-600">Schools</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">50K+</div>
                  <div className="text-gray-600">Students</div>
                </div>
              </div>
            </div>
            <div className="bg-gray-100 rounded-lg p-8 h-96 flex items-center justify-center">
              <div className="text-gray-400">
                [Educational Platform Illustration]
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Story</h2>
          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">The Beginning (2020)</h3>
                  <p className="text-gray-600">
                    Founded by a team of educators and technologists who saw the need for 
                    better digital tools in education during the global shift to remote learning.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Growth & Innovation (2021-2023)</h3>
                  <p className="text-gray-600">
                    Expanded our platform to serve multiple school districts, adding features 
                    for parent engagement, teacher collaboration, and student analytics.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="flex-shrink-0 w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Today (2024-2025)</h3>
                  <p className="text-gray-600">
                    Now serving hundreds of schools worldwide, we continue to innovate with 
                    AI-powered learning insights and personalized educational experiences.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Meet Our Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="text-gray-400">CEO</div>
              </div>
              <h3 className="text-xl font-semibold mb-2">Sarah Johnson</h3>
              <p className="text-green-600 mb-2">Chief Executive Officer</p>
              <p className="text-gray-600 text-sm">
                Former educator with 15 years of experience in educational technology and school administration.
              </p>
            </div>
            <div className="text-center">
              <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="text-gray-400">CTO</div>
              </div>
              <h3 className="text-xl font-semibold mb-2">Michael Chen</h3>
              <p className="text-blue-600 mb-2">Chief Technology Officer</p>
              <p className="text-gray-600 text-sm">
                Software architect with expertise in scalable educational platforms and AI integration.
              </p>
            </div>
            <div className="text-center">
              <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="text-gray-400">CPO</div>
              </div>
              <h3 className="text-xl font-semibold mb-2">Emily Rodriguez</h3>
              <p className="text-purple-600 mb-2">Chief Product Officer</p>
              <p className="text-gray-600 text-sm">
                UX expert focused on creating intuitive educational experiences for all user types.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-8">Our Mission</h2>
          <p className="text-xl max-w-4xl mx-auto mb-12">
            To democratize quality education by providing innovative, accessible, and 
            comprehensive digital tools that empower educators, engage students, 
            and connect families in the learning journey.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Accessibility</h3>
              <p>Making quality education tools available to schools regardless of size or budget.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Innovation</h3>
              <p>Continuously evolving our platform with the latest educational technology trends.</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
              <h3 className="text-xl font-semibold mb-4">Community</h3>
              <p>Building stronger connections between students, parents, teachers, and administrators.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">What People Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg shadow-lg p-6 border">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold">JM</span>
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold">Jennifer Martinez</h4>
                  <p className="text-gray-600 text-sm">High School Principal</p>
                </div>
              </div>
              <p className="text-gray-600">
                &ldquo;Grow Your Need has transformed how our school operates. The parent communication 
                features alone have improved our engagement rates by 300%.&rdquo;
              </p>
              <div className="flex text-yellow-400 mt-4">
                ★★★★★
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6 border">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">DS</span>
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold">David Smith</h4>
                  <p className="text-gray-600 text-sm">Mathematics Teacher</p>
                </div>
              </div>
              <p className="text-gray-600">
                &ldquo;The analytics dashboard helps me understand each student&apos;s progress in real-time. 
                It&apos;s incredibly powerful for personalized learning.&rdquo;
              </p>
              <div className="flex text-yellow-400 mt-4">
                ★★★★★
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6 border">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-semibold">LW</span>
                </div>
                <div className="ml-4">
                  <h4 className="font-semibold">Lisa Wang</h4>
                  <p className="text-gray-600 text-sm">Parent</p>
                </div>
              </div>
              <p className="text-gray-600">
                &ldquo;Finally, a platform where I can stay connected with my child&apos;s education. 
                The mobile app makes it so easy to track progress and communicate with teachers.&rdquo;
              </p>
              <div className="flex text-yellow-400 mt-4">
                ★★★★★
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}