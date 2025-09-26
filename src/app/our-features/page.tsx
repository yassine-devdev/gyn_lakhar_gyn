import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { LandingBackground } from '@/components/LandingBackground'

const coreFeatures = [
  {
    title: 'Student Intelligence Hub',
    description:
      'Centralize enrollment, attendance, and growth signals so every student receives proactive support.',
    highlights: ['Unified profiles & history', 'Attendance automation', 'Progress & wellbeing signals', 'Action-ready analytics'],
    icon: '🎓',
  },
  {
    title: 'Family Connection Portal',
    description:
      'Invite parents and guardians into the journey with instant updates, collaborative notes, and celebrations.',
    highlights: ['Personalized timelines', 'Messaging & translation', 'Events & reminders', 'Learning moments gallery'],
    icon: '💬',
  },
  {
    title: 'Educator Command Center',
    description:
      'Design lessons, track mastery, and orchestrate interventions across classes with clarity.',
    highlights: ['Lesson planning canvas', 'Live progress dashboards', 'Differentiation workflows', 'Automatic nudges'],
    icon: '👩‍🏫',
  },
  {
    title: 'Operations Suite',
    description:
      'Streamline school operations with integrated finance, compliance, and resource planning.',
    highlights: ['Budget & invoice tracking', 'Staff collaboration', 'Audit-ready compliance', 'Resource utilization'],
    icon: '🏛️',
  },
  {
    title: 'Communication Network',
    description:
      'Coordinate announcements, targeted alerts, and secure dialogue across your entire community.',
    highlights: ['Smart announcements', 'Crisis-ready alerts', 'Stakeholder segmentation', 'Two-way feedback'],
    icon: '🔔',
  },
  {
    title: 'Insight Studio',
    description:
      'Build dynamic dashboards and predictive models that turn school data into inspiring stories.',
    highlights: ['Drag-and-drop dashboards', 'Predictive alerts', 'Benchmarking collections', 'Export & shareable stories'],
    icon: '📊',
  },
]

const toolHighlights = [
  {
    title: 'Smart Calendar',
    description: 'Auto-sync staff, classes, and families with conflict detection and intelligent reminders.',
    icon: '🗓️',
  },
  {
    title: 'Digital Resource Library',
    description: 'Curate curriculum, content, and assignments in a searchable, permissions-aware hub.',
    icon: '📚',
  },
  {
    title: 'Embedded Video Classrooms',
    description: 'Launch secure live sessions or hybrid experiences with recordings and attendance tracking.',
    icon: '🎥',
  },
  {
    title: 'Assessment Builder',
    description: 'Generate adaptable assessments with automated grading and instant student feedback.',
    icon: '📝',
  },
]

const capabilityPillars = [
  {
    title: 'AI Guidance Engine',
    description:
      'Machine learning surfaces focus areas, celebrates wins, and recommends timely action for every learner.',
    icon: '⚙️',
  },
  {
    title: 'Anywhere Access',
    description:
      'Responsive experiences across desktop, tablet, and mobile keep everyone aligned wherever learning happens.',
    icon: '📱',
  },
  {
    title: 'Enterprise Trust',
    description:
      'SOC2-ready infrastructure, fine-grained roles, and rigorous privacy compliance protect your community.',
    icon: '🛡️',
  },
]

const impactMetrics = [
  { value: '85%', label: 'Admin time saved', detail: 'Automated workflows free your team for strategic projects.' },
  { value: '92%', label: 'Family engagement', detail: 'Parents stay connected through transparent, joyful updates.' },
  { value: '78%', label: 'Operational savings', detail: 'Reduce redundant tools and paper-heavy processes.' },
  { value: '96%', label: 'User satisfaction', detail: 'Students, educators, and families love the experience.' },
]

export default function OurFeaturesPage() {
  return (
    <LandingBackground className="pb-32">
      <Navigation />

      <main className="container mx-auto px-4 py-16 space-y-24">
        {/* Hero */}
        <section className="grid min-h-[calc(100dvh-5rem)] grid-cols-1 items-center gap-10 py-10 lg:grid-cols-2">
          <div className="flex h-full max-w-xl flex-col justify-center space-y-5">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-300 text-sm font-medium">
              Experience the full platform
            </span>
            <h1 className="text-[2.4rem] font-bold leading-tight text-white md:text-[2.8rem] lg:text-[3.1rem]">
              Everything schools, families, and learners need to thrive—crafted in one intelligent canvas.
            </h1>
            <p className="text-base md:text-lg text-slate-300 leading-relaxed">
              From the classroom to the board room, Grow Your Need orchestrates meaningful journeys with clarity,
              connection, and beautiful design.
            </p>
          </div>

          <div className="relative flex h-full items-center justify-center">
            <div className="absolute inset-y-6 left-1/2 h-[70%] w-64 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />
            <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 shadow-xl shadow-purple-900/40">
              <Image
                src="/images_grow/individual-phone.png"
                alt="Grow Your Need feature screens"
                width={640}
                height={520}
                className="h-full w-full object-contain"
                priority
              />
            </div>
          </div>
        </section>

        {/* Core Features */}
        <section className="space-y-12">
          <h2 className="text-3xl font-semibold text-white text-center">Core feature suites</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coreFeatures.map((feature) => (
              <div key={feature.title} className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur p-8 shadow-xl shadow-slate-950/40">
                <div className="text-3xl">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mt-4">{feature.title}</h3>
                <p className="text-slate-300 mt-3 leading-relaxed">{feature.description}</p>
                <ul className="mt-6 space-y-2 text-sm text-slate-200/80">
                  {feature.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-pink-400"></span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Tools Spotlight */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="absolute -top-6 -left-10 w-48 h-48 bg-pink-500/15 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-6 -right-6 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>
            <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-pink-900/40">
              <Image
                src="/images_grow/undefined__Ultra-realistic,_ci (1).png"
                alt="Educators collaborating using Grow Your Need"
                width={640}
                height={520}
                className="object-cover"
              />
            </div>
          </div>
          <div className="order-1 lg:order-2 space-y-6 text-slate-300">
            <h2 className="text-3xl font-semibold text-white">Powerful tools, built-in</h2>
            <p>
              Beyond core features, we deliver a suite of productivity boosters that streamline every interaction.
              Configure, extend, and inspire without ever leaving the platform.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {toolHighlights.map((tool) => (
                <div key={tool.title} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/30">
                  <div className="text-2xl">{tool.icon}</div>
                  <h3 className="text-lg font-semibold text-white mt-2">{tool.title}</h3>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">{tool.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Advanced Capabilities */}
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur p-12 space-y-10">
          <h2 className="text-3xl font-semibold text-white text-center">Capabilities that look ahead</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {capabilityPillars.map((pillar) => (
              <div key={pillar.title} className="rounded-2xl border border-white/10 bg-slate-950/70 p-8 text-center shadow-lg shadow-slate-950/40">
                <div className="text-4xl">{pillar.icon}</div>
                <h3 className="text-xl font-semibold text-white mt-4">{pillar.title}</h3>
                <p className="text-slate-300 mt-3 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Impact metrics */}
        <section className="space-y-10 text-center">
          <h2 className="text-3xl font-semibold text-white">Measurable transformation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {impactMetrics.map((metric) => (
              <div key={metric.label} className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-lg shadow-slate-950/40">
                <p className="text-4xl font-bold text-white">{metric.value}</p>
                <p className="text-sm uppercase tracking-wide text-pink-200/80 mt-2">{metric.label}</p>
                <p className="text-slate-300 mt-4 text-sm leading-relaxed">{metric.detail}</p>
              </div>
            ))}
          </div>
          <div className="pt-4">
            <h3 className="text-2xl font-semibold text-white">Bring Grow Your Need to your campus</h3>
            <p className="text-slate-300 max-w-2xl mx-auto mt-3">
              Our team will help you design an onboarding journey tailored to your goals, data systems, and change roadmap.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/contact-us"
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white font-semibold rounded-full hover:from-pink-400 hover:to-indigo-400 transition-all transform hover:scale-[1.02] shadow-lg shadow-pink-500/30"
              >
                Request a demo
              </Link>
              <Link 
                href="/state-demo"
                className="inline-flex items-center px-8 py-4 border border-slate-600/60 text-slate-200 font-semibold rounded-full hover:border-pink-400 hover:text-white transition-all"
              >
                Explore the live playground
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </LandingBackground>
  )
}