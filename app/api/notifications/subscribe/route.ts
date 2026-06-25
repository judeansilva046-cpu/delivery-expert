/**
 * API Route: Subscribe to Push Notifications
 * POST /api/notifications/subscribe
 * Task #28: PWA Implementation
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const subscription = await request.json()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Store subscription in database
    const { error } = await supabase.from('push_subscriptions').upsert(
      {
        user_id: user.id,
        subscription: subscription,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )

    if (error) {
      throw error
    }

    logger.info('Push subscription stored', { userId: user.id })

    return NextResponse.json(
      { success: true, message: 'Subscription stored' },
      { status: 200 }
    )
  } catch (error) {
    logger.error('Failed to subscribe to notifications', {}, error instanceof Error ? error : new Error(String(error)))

    return NextResponse.json(
      { error: 'Failed to subscribe' },
      { status: 500 }
    )
  }
}
