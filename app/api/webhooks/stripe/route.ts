import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'
import Stripe from 'stripe'

function getAdminSupabase() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } }
  )
}

async function upsertSubscription(userId: string, customerId: string, status: string) {
  const supabase = getAdminSupabase()
  await supabase.from('profiles').upsert({
    id: userId,
    stripe_customer_id: customerId,
    subscription_status: status,
    updated_at: new Date().toISOString(),
  })
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Webhook signature invalid' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      const userId  = session.metadata?.userId || session.client_reference_id
      if (userId && session.customer) {
        await upsertSubscription(userId, session.customer as string, 'active')
      }
      break
    }
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const sub     = event.data.object as Stripe.Subscription
      const supabase = getAdminSupabase()
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('stripe_customer_id', sub.customer as string)
        .single()
      if (data) {
        const status = sub.status === 'active' || sub.status === 'trialing' ? 'active' : 'inactive'
        await upsertSubscription(data.id, sub.customer as string, status)
      }
      break
    }
  }

  return NextResponse.json({ received: true })
}
