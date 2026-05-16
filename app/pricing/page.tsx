import Link from 'next/link'

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <Link href="/" className="text-xl font-bold text-blue-700">🐶 EyeRelax Pro</Link>
        <Link href="/login" className="text-sm bg-blue-600 text-white px-4 py-1.5 rounded-full hover:bg-blue-700">
          Sign in
        </Link>
      </nav>

      <section className="text-center px-6 pt-16 pb-10 max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple pricing</h1>
        <p className="text-gray-500 text-lg">Start free. Upgrade when you need more.</p>
      </section>

      <section className="max-w-3xl mx-auto px-6 pb-24 grid sm:grid-cols-2 gap-6">
        {/* Free */}
        <div className="bg-white border border-gray-200 rounded-2xl p-8 flex flex-col">
          <div className="text-lg font-semibold text-gray-900 mb-1">Free</div>
          <div className="text-4xl font-bold text-gray-900 mb-1">$0</div>
          <div className="text-gray-400 text-sm mb-8">forever</div>
          <ul className="space-y-3 text-sm text-gray-600 flex-1 mb-8">
            {[
              '✅ 5-minute interval only',
              '✅ Dog emoji focal point',
              '✅ Ambient relaxation music',
              '✅ Mute & pause controls',
              '❌ Custom intervals (10 / 15 min)',
              '❌ Upload your own photo',
              '❌ Real dog bark sound',
            ].map(f => <li key={f}>{f}</li>)}
          </ul>
          <Link
            href="/login"
            className="block text-center border border-gray-300 text-gray-700 py-2.5 rounded-full text-sm font-semibold hover:border-gray-400 transition"
          >
            Get started
          </Link>
        </div>

        {/* Pro */}
        <div className="bg-blue-600 rounded-2xl p-8 flex flex-col text-white relative overflow-hidden">
          <div className="absolute -top-4 -right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-4 py-1 rounded-full rotate-12">
            POPULAR
          </div>
          <div className="text-lg font-semibold mb-1">Pro</div>
          <div className="text-4xl font-bold mb-1">$7</div>
          <div className="text-blue-200 text-sm mb-8">per month · cancel anytime</div>
          <ul className="space-y-3 text-sm flex-1 mb-8">
            {[
              '✅ All free features',
              '✅ 5 / 10 / 15 minute intervals',
              '✅ Upload your own photo',
              '✅ Real dog bark sound',
              '✅ Priority support',
            ].map(f => <li key={f}>{f}</li>)}
          </ul>
          <Link
            href="/login?plan=pro"
            className="block text-center bg-white text-blue-600 py-2.5 rounded-full text-sm font-semibold hover:bg-blue-50 transition"
          >
            Start Pro — $7/mo
          </Link>
        </div>
      </section>

      <section className="pb-20 px-6 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">FAQ</h2>
        {[
          ['Can I cancel anytime?', 'Yes — cancel from your account settings. No questions asked.'],
          ['Is there a free trial?', 'The free plan is free forever. No trial period needed.'],
          ['What payment methods?', 'All major credit and debit cards via Stripe.'],
          ['Can I switch plans?', 'Yes, upgrade or downgrade at any time from your account.'],
        ].map(([q, a]) => (
          <div key={q as string} className="mb-6">
            <div className="font-semibold text-gray-900 mb-1">{q}</div>
            <div className="text-gray-500 text-sm">{a}</div>
          </div>
        ))}
      </section>
    </main>
  )
}
