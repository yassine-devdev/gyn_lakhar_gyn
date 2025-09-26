import Navigation from '@/components/Navigation'
import Link from 'next/link'
import Image from 'next/image'
import { LandingBackground } from '@/components/LandingBackground'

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

const footerLinks = [
  { href: '/who-we-are', label: 'Who We Are' },
  { href: '/our-features', label: 'Our Features' },
  { href: '/our-vision', label: 'Our Vision' },
  { href: '/contact-us', label: 'Contact Us' }
]

export default function Home() {
  return (
    <LandingBackground className="overflow-hidden">
      <main className="h-[100dvh] overflow-y-auto scroll-smooth snap-y snap-mandatory">
        {/* Hero Section */}
        <section className="fade-section snap-start h-[100dvh] overflow-hidden flex flex-col">
          <div className="flex-shrink-0">
            <Navigation variant="glass" />
          </div>

          <div className="flex-1">
            <div className="container mx-auto flex h-full flex-col gap-8 px-4 pb-6 pt-4 lg:flex-row lg:items-center">
              <div className="flex h-full flex-1 flex-col justify-center text-center lg:text-left">
                <div className="mx-auto inline-flex items-center rounded-full bg-pink-500/10 px-4 py-2 text-sm font-medium text-pink-300 lg:mx-0">
                  🚀 Welcome to Grow Your Need
                </div>
                <h1 className="mt-4 text-[2.5rem] font-bold leading-tight text-white md:text-[2.9rem] lg:text-[3.25rem]">
                  Transform Learning with Intelligent Experiences
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
                  We help schools, parents, and educators unlock modern education through beautiful technology,
                  real-time insights, and human-centered design.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-4 sm:flex-row sm:justify-start">
                  <Link
                    href="/sign-up"
                    className="inline-flex items-center rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 px-8 py-4 font-semibold text-white shadow-lg shadow-pink-500/30 transition-all hover:from-pink-400 hover:to-indigo-400 hover:scale-[1.02]"
                  >
                    Get Started Free
                    <svg className="ml-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>

                  <Link
                    href="/our-features"
                    className="inline-flex items-center rounded-full border border-slate-600/60 px-8 py-4 font-semibold text-slate-200 transition-all hover:border-pink-400 hover:text-white"
                  >
                    Explore Features
                  </Link>
                </div>
              </div>

              <div className="relative flex h-full flex-1 items-center justify-center">
                <div className="absolute inset-y-4 left-1/2 w-56 -translate-x-1/2 rounded-full bg-pink-500/20 blur-3xl md:w-72" />
                <div className="relative grid h-full w-full max-h-[58dvh] max-w-xl grid-cols-2 gap-4 md:max-w-2xl">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-1">
                      <Image
                        src="/images_grow/teacher.png"
                        alt="Teacher guiding students"
                        width={320}
                        height={380}
                        className="h-full w-full rounded-3xl border border-white/10 object-contain shadow-xl shadow-purple-500/30"
                        priority
                      />
                    </div>
                    <div className="flex flex-1">
                      <Image
                        src="/images_grow/parent-lady.png"
                        alt="Parent engaging with platform"
                        width={320}
                        height={240}
                        className="h-full w-full rounded-3xl border border-white/10 object-contain shadow-xl shadow-pink-500/30"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-1">
                      <Image
                        src="/images_grow/kid-1.png"
                        alt="Student learning"
                        width={280}
                        height={320}
                        className="h-full w-full rounded-3xl border border-white/10 object-contain shadow-xl shadow-indigo-500/30"
                      />
                    </div>
                    <div className="flex flex-1">
                      <Image
                        src="/images_grow/individual-phone.png"
                        alt="Platform mobile experience"
                        width={280}
                        height={220}
                        className="h-full w-full rounded-3xl border border-white/10 object-contain shadow-xl shadow-purple-500/20"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Section */}
  <section className="fade-section snap-start h-[100dvh] overflow-hidden px-4">
          <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-center gap-10 text-center">
            <div className="space-y-4">
              <h2 className="text-3xl font-semibold text-white md:text-4xl">Discover the Experience</h2>
              <p className="text-base leading-relaxed text-slate-300 md:text-lg">
                Jump straight into the pathways designed for administrators, educators, parents, and students. Every link opens a curated workspace that reflects their journey inside Grow Your Need.
              </p>
            </div>

            <div className="mx-auto w-full max-w-6xl">
              <div className="max-h-[60dvh] overflow-y-auto pr-1">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {pages.map((page) => (
                    <Link key={page.href} href={page.href} className="group">
                      <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur transition-transform duration-300 group-hover:-translate-y-1">
                        <div className={`absolute inset-0 bg-gradient-to-br ${page.color} opacity-20 transition-opacity group-hover:opacity-40`} />
                        <div className="relative flex h-full flex-col justify-between text-left">
                          <div className="flex items-center justify-between">
                            <span className="text-3xl">{page.icon}</span>
                            <span className={`h-10 w-10 rounded-full bg-gradient-to-r ${page.color} opacity-30`} />
                          </div>
                          <div className="mt-6 space-y-2">
                            <h3 className="text-lg font-semibold text-white">{page.title}</h3>
                            <p className="text-sm leading-relaxed text-slate-300">{page.description}</p>
                          </div>
                          <div className="mt-6 flex items-center text-sm font-medium text-pink-300 transition-all group-hover:gap-3">
                            <span>Learn more</span>
                            <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
  <section className="fade-section snap-start h-[100dvh] overflow-hidden">
          <div className="container mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-4 text-center">
            <div className="w-full rounded-3xl border border-white/10 bg-slate-900/70 p-12 backdrop-blur-xl shadow-2xl shadow-purple-900/40">
              <h2 className="text-3xl font-semibold text-white md:text-4xl">
                Ready to start your journey?
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-300 md:text-xl">
                Join thousands of learners who trust Grow Your Need to illuminate every milestone and nurture meaningful connections between classrooms and homes.
              </p>
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Link
                  href="/sign-up"
                  className="inline-flex items-center rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 px-8 py-4 font-semibold text-white shadow-lg shadow-pink-500/30 transition-all hover:from-pink-400 hover:to-indigo-400 hover:scale-[1.02]"
                >
                  Get Started Free
                  <svg className="ml-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  href="/our-features"
                  className="inline-flex items-center rounded-full border border-slate-600/60 px-8 py-4 font-semibold text-slate-200 transition-all hover:border-pink-400 hover:text-white"
                >
                  Explore Features
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Section */}
  <section className="fade-section snap-start h-[100dvh] overflow-hidden">
          <div className="container mx-auto flex h-full flex-col items-center justify-center gap-10 px-4 text-center">
            <div className="space-y-4">
              <h2 className="text-3xl font-semibold text-white md:text-4xl">Stay connected</h2>
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-300 md:text-lg">
                We&apos;re building an ecosystem that celebrates curiosity and empowers every educator, student, and parent. Dive deeper into the stories that shape Grow Your Need.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-slate-200">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full border border-white/10 px-5 py-2 transition-colors hover:border-pink-400 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              <a
                href="mailto:hello@growyourneed.com"
                className="rounded-full border border-white/10 px-5 py-2 transition-colors hover:border-pink-400 hover:text-white"
              >
                hello@growyourneed.com
              </a>
            </div>

            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              © {new Date().getFullYear()} Grow Your Need. Crafted with care.
            </p>
          </div>
        </section>
      </main>
    </LandingBackground>
  )
}