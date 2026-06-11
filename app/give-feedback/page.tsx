import { createClient } from '@/lib/supabase/server'
import FeedbackPageClient from '@/components/FeedbackPageClient'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '我要反馈' }

/**
 * "Give feedback" entry page.
 *
 * Data:
 * - Fetches reference data (`types`, `provinces`) on the server, then passes to
 *   `FeedbackPageClient` for the interactive form UX (client component).
 */
export default async function GiveFeedbackPage() {
  const supabase = await createClient()
  const [{ data: types }, { data: provinces }] = await Promise.all([
    supabase.from('types').select('id, name').order('created_at', { ascending: true }),
    supabase.from('provinces').select('id, name').order('name'),
  ])

  return (
    <div className="give-feedback-page-wrapper">
      <FeedbackPageClient
        types={types ?? []}
        provinces={provinces ?? []}
      />
    </div>
  )
}
