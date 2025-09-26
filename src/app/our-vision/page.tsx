import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { LandingBackground } from '@/components/LandingBackground'

const visionGoals = [
  {
    title: 'Universal Access',
    description: 'Design flexible infrastructure that adapts to every region, language, and budget.',
    icon: '🌐',
  },
  {
    title: 'Intelligent Learning',
    description: 'Harness AI to deliver adaptive pathways and celebrate every milestone along the way.',
    icon: '🧠',
  },
  {
    title: 'Global Community',
    description: 'Connect students, educators, and families to spark collaboration beyond classroom walls.',
    icon: '🌍',
  },
  {
    title: 'Insightful Leadership',
    description: 'Elevate school decisions with transparent, ethical, and actionable analytics.',
    icon: '📈',
  },
]

const horizonRoadmap = [
  {
    year: '2025',
    title: 'AI Learning Companion',
    description:
      'Adaptive assistants that surface personalised prompts, celebrate wins, and offer coaching in real time.',
  },
  {
    year: '2026',
    title: 'Immersive Worlds',
    description:
      'Deploy mixed-reality classrooms that turn subjects into lived experiences and empower hands-on discovery.',
  },
  {
    year: '2027',
    title: 'Global Collaboration Grid',
    description:
      'Launch a global exchange network matching schools for co-created projects and cultural storytelling.',
  },
  {
    year: '2028',
    title: 'Verifiable Learning Trails',
    description:
      'Issue blockchain-secured credentials and portfolios that travel with learners for life.',
  },
]

const innovationPillars = [
  {
    title: 'Responsible AI Lab',
    description: 'We embed bias checks, transparency dashboards, and educator oversight into every predictive model.',
    icon: '🔬',
  },
  {
    title: 'Design Futurism',
    description: 'Our studios craft sensory-rich experiences that feel cinematic yet purposeful and calm.',
    icon: '🎨',
  },
  {
    title: 'Trusted Infrastructure',
    description: 'Built on zero-trust principles with geo-distributed resiliency, ensuring learning never pauses.',
    icon: '🛡️',
  },
]

const impactHighlights = [
  { value: '500+', label: 'Schools', detail: 'Partnered across 25 countries and counting.' },
  { value: '50K+', label: 'Learners', detail: 'Students who experience personal growth through our journeys.' },
  { value: '5K+', label: 'Educators', detail: 'Teachers designing meaningful connections every day.' },
  { value: '98%', label: 'Satisfaction', detail: 'Communities who say Grow Your Need sparks joy and trust.' },
]

export default function OurVisionPage() {
  return (
    <LandingBackground className="pb-32">
      <Navigation />

      <main className="container mx-auto px-4 py-16 space-y-24">
        {/* Hero */}
        <section className="grid min-h-[calc(100dvh-5rem)] grid-cols-1 items-center gap-10 py-10 lg:grid-cols-2">
          <div className="flex h-full max-w-xl flex-col justify-center space-y-5">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-purple-500/10 text-purple-300 text-sm font-medium">
              The future we are building
            </span>
            <h1 className="text-[2.4rem] font-bold leading-tight text-white md:text-[2.8rem] lg:text-[3.1rem]">
              Learning should feel like possibility. We’re crafting the systems that make it real.
            </h1>
            <p className="text-base md:text-lg text-slate-300 leading-relaxed">
              Our vision is a connected, intelligent, and compassionate ecosystem where every learner is seen,
              every educator is supported, and every family feels confident in the journey.
            </p>
          </div>

          <div className="relative flex h-full items-center justify-center">
            <div className="absolute inset-y-6 left-1/2 h-[70%] w-64 -translate-x-1/2 rounded-full bg-purple-500/20 blur-3xl" />
            <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 shadow-xl shadow-purple-900/40">
              <Image
                src="/images_grow/teacher.png"
                alt="Educator inspiring students"
                width={640}
                height={520}
                className="h-full w-full object-contain"
                priority
              />
            </div>
          </div>
        </section>

        {/* Goals */}
        <section className="space-y-12 text-center">
          <h2 className="text-3xl font-semibold text-white">Guiding horizons</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {visionGoals.map((goal) => (
              <div key={goal.title} className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur p-8 shadow-xl shadow-slate-950/40">
                <div className="text-3xl">{goal.icon}</div>
                <h3 className="text-xl font-semibold text-white mt-4">{goal.title}</h3>
                <p className="text-slate-300 mt-3 leading-relaxed">{goal.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Vision narrative */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 relative">
            <div className="absolute -top-8 -left-8 w-52 h-52 bg-pink-500/15 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-indigo-500/15 rounded-full blur-3xl"></div>
            <div className="relative grid grid-cols-2 gap-4">
              <Image
                src="/images_grow/kid-2.png"
                alt="Student exploring science"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-indigo-900/30"
              />
              <Image
                src="/images_grow/father-kids.png"
                alt="Family learning together"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-pink-900/30"
              />
              <Image
                src="/images_grow/undefined_Ultra-realistic,_cin.png"
                alt="Students collaborating virtually"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-purple-900/30"
              />
              <Image
                src="/images_grow/teacher-1.png"
                alt="Teacher guiding a project"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-indigo-900/30"
              />
            </div>
          </div>
          <div className="order-1 lg:order-2 space-y-6 text-slate-300">
            <h2 className="text-3xl font-semibold text-white">A learning future for everyone</h2>
            <p>
              We imagine classrooms alive with curiosity, dashboards that translate data into empathy, and
              networks that celebrate diverse voices. Our work is to reduce friction so humans can do what humans do best—connect, wonder, and grow.
            </p>
            <p>
              By fusing cutting-edge intelligence with intentional design, we’re shaping experiences that feel
              personal, predictive, and profoundly caring.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-200">
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">✨ Learner-first decisions</li>
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">🌱 Sustainable adoption</li>
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">🌐 Inclusive ecosystems</li>
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">🔒 Ethical stewardship</li>
            </ul>
          </div>
        </section>

        {/* Roadmap */}
        <section className="rounded-3xl border border.white/10 bg-slate-900/60 backdrop-blur p-12">
          <h2 className="text-3xl font-semibold text-white text-center mb-10">Our horizon roadmap</h2>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500 via-pink-500 to-indigo-500 opacity-40"></div>
            <div className="space-y-10 pl-12">
              {horizonRoadmap.map((item) => (
                <div key={item.year} className="relative">
                  <div className="absolute left-[-3.1rem] top-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-slate-950 text-sm font-semibold text-white shadow-lg shadow-purple-900/30">
                    {item.year}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-6">
                    <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                    <p className="text-slate-300 mt-3 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Innovation */}
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900/80 to-slate-950 p-12 space-y-10">
          <h2 className="text-3xl font-semibold text-white text-center">Innovation at our core</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {innovationPillars.map((pillar) => (
              <div key={pillar.title} className="rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-center shadow-lg shadow-slate-950/40">
                <div className="text-4xl">{pillar.icon}</div>
                <h3 className="text-xl font-semibold text-white mt-4">{pillar.title}</h3>
                <p className="text-slate-300 mt-3 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Impact */}
        <section className="space-y-10 text-center">
          <h2 className="text-3xl font-semibold text-white">Impact we’re proud of</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {impactHighlights.map((impact) => (
              <div key={impact.label} className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-lg shadow-slate-950/40">
                <p className="text-4xl font-bold text-white">{impact.value}</p>
                <p className="text-sm uppercase tracking-wide text-purple-200/80 mt-2">{impact.label}</p>
                <p className="text-slate-300 mt-4 text-sm leading-relaxed">{impact.detail}</p>
              </div>
            ))}
          </div>
          <p className="text-slate-300 max-w-3xl mx-auto">
            Every iteration, partnership, and prototype brings us closer to a world where education is equitable,
            intuitive, and irresistibly engaging. We’re honored to walk that path with you.
          </p>
        </section>
      </main>

      <Footer />
    </LandingBackground>
  )
}