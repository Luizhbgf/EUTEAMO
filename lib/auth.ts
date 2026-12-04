import 'server-only'

import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Database } from '@/lib/supabase/database'

export type SiteProfile = Database['public']['Tables']['profiles']['Row']

export async function getCurrentProfile(): Promise<{ user: User; profile: SiteProfile } | null> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null

  const { data: profile, error: profileError } = await createAdminClient()
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError || !profile) return null
  return { user, profile }
}

export async function getAdminProfile() {
  const account = await getCurrentProfile()
  return account?.profile.role === 'admin' ? account : null
}
