import Image from 'next/image'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import { LandingBackground } from '@/components/LandingBackground'

const impactStats = [
  {
    value: '500+',
    label: 'Schools Empowered',
    description: 'Modern learning journeys launched across districts worldwide.',
    accent: 'from-pink-500 to-purple-500',
  },
  {
    value: '50K+',
    label: 'Learners Engaged',
    description: 'Students supported with personalized insights and guidance.',
    accent: 'from-indigo-500 to-blue-500',
  },
  {
    value: '5K+',
    label: 'Educators Supported',
    description: 'Teachers equipped with collaborative, data-rich experiences.',
    accent: 'from-emerald-500 to-teal-500',
  },
]

const milestones = [
  {
    year: '2020',
    title: 'A Spark of Possibility',
    description:
      'Born from remote learning challenges, we united educators and technologists to design better experiences.',
  },
  {
    year: '2022',
    title: 'Scaling Human Impact',
    description:
      'We partnered with districts, adding parent engagement, analytics, and collaborative teaching workflows.',
  },
  {
    year: '2024',
    title: 'Intelligence Everywhere',
    description:
      'Grow Your Need now powers AI-driven insights and holistic journeys for global learning communities.',
  },
]

const teamMembers = [
  {
    name: 'Sarah Johnson',
    title: 'Chief Executive Officer',
    bio: 'Former superintendent championing equitable access to transformational tools.',
    image: '/images_grow/parent-lady-2.jpeg',
    tagColor: 'from-pink-500 to-rose-500',
  },
  {
    name: 'Michael Chen',
    title: 'Chief Technology Officer',
    bio: 'Architect of reliable, scalable ecosystems blending AI, realtime data, and security.',
    image: '/images_grow/teacher2.jpeg',
    tagColor: 'from-indigo-500 to-blue-500',
  },
  {
    name: 'Emily Rodriguez',
    title: 'Chief Product Officer',
    bio: 'Design leader crafting human-centered journeys for students, parents, and teachers.',
    image: '/images_grow/parent-lady.png',
    tagColor: 'from-purple-500 to-violet-500',
  },
]

const missionPillars = [
  {
    title: 'Access & Equity',
    description: 'Delivering beautiful, modern experiences to every classroom—no matter the budget or bandwidth.',
    icon: '🌍',
  },
  {
    title: 'Intelligent Insights',
    description: 'Translating data into compassionate guidance that fuels growth and celebrates progress.',
    icon: '💡',
  },
  {
    title: 'Connected Communities',
    description: 'Uniting students, families, and educators around shared stories, goals, and celebrations.',
    icon: '🤝',
  },
]

export default function WhoWeArePage() {
  return (
    <LandingBackground className="pb-32">
      <Navigation />

      <main className="container mx-auto px-4 py-16 space-y-24">
        {/* Hero */}
        <section className="grid min-h-[calc(100dvh-5rem)] grid-cols-1 items-center gap-10 py-10 lg:grid-cols-2">
          <div className="flex h-full max-w-xl flex-col justify-center space-y-5">
            <span className="inline-flex items-center px-4 py-2 rounded-full bg-pink-500/10 text-pink-300 text-sm font-medium">
              Human-first education technology
            </span>
            <h1 className="text-[2.4rem] font-bold leading-tight text-white md:text-[2.8rem] lg:text-[3.1rem]">
              We design learning journeys that feel personal, empowering, and impossible to forget.
            </h1>
            <p className="text-base md:text-lg text-slate-300 leading-relaxed">
              Grow Your Need is a collective of educators, designers, engineers, and strategists building the
              digital infrastructure that brings every school community together.
            </p>
          </div>

          <div className="relative flex h-full items-center justify-center">
            <div className="absolute inset-y-6 left-1/2 h-[70%] w-64 -translate-x-1/2 rounded-full bg-rose-500/20 blur-3xl" />
            <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 shadow-xl shadow-purple-900/40">
              <Image
                src="/images_grow/father-with-kids.jpeg"
                alt="Family learning together with Grow Your Need"
                width={720}
                height={520}
                className="h-full w-full object-contain"
                priority
              />
            </div>
          </div>
        </section>

        {/* Impact */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {impactStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur shadow-lg shadow-slate-950/40 p-8"
            >
              <div className={`inline-flex items-center justify-center rounded-full bg-gradient-to-r ${stat.accent} px-4 py-1 text-sm font-semibold text-white/90`}>Impact</div>
              <p className="text-4xl font-bold text-white mt-6">{stat.value}</p>
              <p className="text-sm uppercase tracking-wide text-slate-400 mt-1">{stat.label}</p>
              <p className="text-slate-300 mt-4 leading-relaxed">{stat.description}</p>
            </div>
          ))}
        </section>

        {/* About */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 space-y-5 text-slate-300">
            <h2 className="text-3xl font-semibold text-white">Why we exist</h2>
            <p>
              Schools deserve tools that feel intuitive. Families deserve transparency. Educators deserve time to
              focus on what matters most—growing brilliant humans. We craft experiences that honour each role in the learning ecosystem.
            </p>
            <p>
              From enrollment management to real-time analytics and parent engagement, our platform adapts to every
              stage of the journey. We listen deeply, iterate quickly, and lead with empathy.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-200">
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">✨ Inclusive by design</li>
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">⚡ Real-time decision support</li>
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">🤝 Built with educators</li>
              <li className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3">🔐 Enterprise-grade privacy</li>
            </ul>
          </div>
          <div className="order-1 lg:order-2 relative">
            <div className="absolute top-10 -left-10 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 -right-6 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl"></div>
            <div className="relative grid grid-cols-2 gap-4">
              <Image
                src="/images_grow/individual-lan.png"
                alt="Educator dashboard overview"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-purple-900/40"
              />
              <Image
                src="/images_grow/mother-with-kids.png"
                alt="Parent supporting a student"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-pink-900/30"
              />
              <Image
                src="/images_grow/teacher-1.png"
                alt="Teacher using Grow Your Need in class"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-indigo-900/30"
              />
              <Image
                src="/images_grow/undefined__Ultra-realistic,_ci.png"
                alt="Students collaborating"
                width={320}
                height={260}
                className="rounded-3xl border border-white/10 shadow-2xl shadow-purple-900/30"
              />
            </div>
          </div>
        </section>

        {/* Journey */}
        <section className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur p-10">
          <h2 className="text-3xl font-semibold text-white text-center mb-10">Our journey, shaped with you</h2>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-pink-500 via-purple-500 to-indigo-500 opacity-40"></div>
            <div className="space-y-10 pl-12">
              {milestones.map((milestone) => (
                <div key={milestone.year} className="relative">
                  <div className="absolute left-[-3.1rem] top-0 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-slate-950 text-sm font-semibold text-white shadow-lg shadow-pink-900/30">
                    {milestone.year}
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-6">
                    <h3 className="text-xl font-semibold text-white">{milestone.title}</h3>
                    <p className="text-slate-300 mt-3 leading-relaxed">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="space-y-10">
          <h2 className="text-3xl font-semibold text-white text-center">Meet the leadership</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {teamMembers.map((member) => (
              <div
                key={member.name}
                className="rounded-3xl border border-white/10 bg-slate-900/70 backdrop-blur p-8 text-center shadow-xl shadow-slate-950/40"
              >
                <div className="relative mx-auto mb-6 h-36 w-36 overflow-hidden rounded-full border border-white/20">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover"
                    sizes="144px"
                  />
                </div>
                <div className={`inline-flex rounded-full bg-gradient-to-r ${member.tagColor} px-4 py-1 text-xs font-semibold text-white/90`}>Leadership</div>
                <h3 className="text-xl font-semibold text-white mt-4">{member.name}</h3>
                <p className="text-sm text-pink-200/80 uppercase tracking-wide mt-1">{member.title}</p>
                <p className="text-slate-300 mt-4 text-sm leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Mission */}
        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900/80 to-slate-950 p-12 space-y-10">
          <h2 className="text-3xl font-semibold text-white text-center">Our mission in three promises</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {missionPillars.map((pillar) => (
              <div key={pillar.title} className="rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-center shadow-lg shadow-slate-950/40">
                <div className="text-4xl">{pillar.icon}</div>
                <h3 className="text-xl font-semibold text-white mt-4">{pillar.title}</h3>
                <p className="text-slate-300 mt-3 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </LandingBackground>
  )
}