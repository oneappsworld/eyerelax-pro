import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EyeRelaxApp from './EyeRelaxApp'

export default async function AppPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_status')
    .eq('id', user.id)
    .single()

  const isPro = profile?.subscription_status === 'active'

  return <EyeRelaxApp isPro={isPro} userEmail={user.email ?? ''} />
}
