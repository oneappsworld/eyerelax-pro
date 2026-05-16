import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <span className="text-xl font-bold text-blue-700">🐶 EyeRelax Pro</span>
        <div className="flex gap-4">
          <Link href="/pricing" className="text-sm text-gray-600 hover:text-gray-900">Pricing</Link>
          <Link href="/login" className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded-full hover:bg-blue-700">
            Sign in
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 pt-20 pb-24 max-w-3xl mx-auto">
        <div className="text-7xl mb-6">🐶</div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-5">
          Rest your eyes.<br />Every 15 minutes.
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-xl mx-auto">
          A guided focal-point exercise that moves across your screen to reduce eye strain,
          prevent fatigue, and keep you sharp during long work sessions.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="bg-blue-600 text-white px-8 py-3.5 rounded-full text-lg font-semibold hover:bg-blue-700 transition"
          >
            Start for free
          </Link>
          <Link
            href="/pricing"
            className="border border-gray-300 text-gray-700 px-8 py-3.5 rounded-full text-lg font-semibold hover:border-gray-400 transition"
          >
            See pricing
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">Free forever · No credit card required</p>
      </section>

      {/* How it works */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-14">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-10 text-center">
            {[
              { icon: '⏱️', title: 'Set your interval', desc: 'Choose 5, 10, or 15 minutes between exercises.' },
              { icon: '👀', title: 'Follow the dog', desc: 'A focal point moves to the screen edges — just track it with your eyes.' },
              { icon: '😌', title: 'Feel the relief', desc: 'Reduced eye strain, headaches, and fatigue after just one session.' },
            ].map(({ icon, title, desc }) => (
              <div key={title}>
                <div className="text-4xl mb-4">{icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="py-20 px-6 max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why eye exercises matter</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          {[
            { stat: '65%', desc: 'of people who use computers daily experience digital eye strain' },
            { stat: '20-20-20', desc: 'rule: every 20 min, look at something 20 ft away for 20 seconds' },
            { stat: '50%', desc: 'reduction in eye fatigue reported with regular focal-point exercises' },
            { stat: '2 min', desc: 'is all it takes — each exercise session is under 2 minutes' },
          ].map(({ stat, desc }) => (
            <div key={stat} className="bg-blue-50 rounded-2xl p-6">
              <div className="text-3xl font-bold text-blue-600 mb-2">{stat}</div>
              <p className="text-gray-600 text-sm">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-blue-600 py-20 px-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Start relaxing your eyes today</h2>
        <p className="text-blue-100 mb-8">Free plan available. Upgrade for full features.</p>
        <Link
          href="/login"
          className="bg-white text-blue-600 px-8 py-3.5 rounded-full text-lg font-semibold hover:bg-blue-50 transition"
        >
          Get started free
        </Link>
      </section>

      <footer className="text-center py-8 text-gray-400 text-sm">
        © {new Date().getFullYear()} EyeRelax Pro · <Link href="/pricing" className="hover:text-gray-600">Pricing</Link>
      </footer>
    </main>
  )
}
