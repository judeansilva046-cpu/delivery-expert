/**
 * API Route: Unsubscribe from Push Notifications
 * POST /api/notifications/unsubscribe
 * Task #28: PWA Implementation
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Remove subscription from database
    const { error } = await supabase
      .from('push_subscriptions')
      .delete()
      .eq('user_id', user.id)

    if (error) {
      throw error
    }

    logger.info('Push subscription removed', { userId: user.id })

    return NextResponse.json(
      { success: true, message: 'Unsubscribed from notifications' },
      { status: 200 }
    )
  } catch (error) {
    logger.error(
      'Failed to unsubscribe from notifications',
      {},
      error instanceof Error ? error : new Error(String(error))
    )

    return NextResponse.json(
      { error: 'Failed to unsubscribe' },
      { status: 500 }
    )
  }
}
