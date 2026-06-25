/**
 * useEmail Hook
 * React hook for email operations with loading and error handling
 * Task #29: Email Configuration
 */

import { useState, useCallback } from 'react'
import {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendDailyDigest,
  sendAlertNotification,
} from '@/lib/resend'
import { logger } from '@/lib/logger'

interface EmailState {
  sent: boolean
  loading: boolean
  error: Error | null
  messageId?: string
}

interface UseEmailReturn extends EmailState {
  sendWelcome: (params: Parameters<typeof sendWelcomeEmail>[0]) => Promise<void>
  sendPasswordReset: (params: Parameters<typeof sendPasswordResetEmail>[0]) => Promise<void>
  sendVerification: (params: Parameters<typeof sendVerificationEmail>[0]) => Promise<void>
  sendDigest: (params: Parameters<typeof sendDailyDigest>[0]) => Promise<void>
  sendAlert: (params: Parameters<typeof sendAlertNotification>[0]) => Promise<void>
  reset: () => void
}

/**
 * Custom hook for email operations
 * Manages email sending with loading and error states
 */
export function useEmail(): UseEmailReturn {
  const [state, setState] = useState<EmailState>({
    sent: false,
    loading: false,
    error: null,
  })

  const setLoading = useCallback((loading: boolean) => {
    setState((prev) => ({ ...prev, loading }))
  }, [])

  const setSent = useCallback((messageId?: string) => {
    setState((prev) => ({ ...prev, sent: true, error: null, loading: false, messageId }))
  }, [])

  const setError = useCallback((error: Error) => {
    logger.error('Email operation error', { error: error.message })
    setState((prev) => ({ ...prev, error, loading: false, sent: false }))
  }, [])

  const reset = useCallback(() => {
    setState({ sent: false, loading: false, error: null })
  }, [])

  /**
   * Send welcome email
   */
  const sendWelcome = useCallback(
    async (params: Parameters<typeof sendWelcomeEmail>[0]) => {
      try {
        setLoading(true)
        const result = await sendWelcomeEmail(params)
        setSent(result?.id)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to send welcome email'))
      }
    },
    [setLoading, setSent, setError]
  )

  /**
   * Send password reset email
   */
  const sendPasswordReset = useCallback(
    async (params: Parameters<typeof sendPasswordResetEmail>[0]) => {
      try {
        setLoading(true)
        const result = await sendPasswordResetEmail(params)
        setSent(result?.id)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to send password reset email'))
      }
    },
    [setLoading, setSent, setError]
  )

  /**
   * Send verification email
   */
  const sendVerification = useCallback(
    async (params: Parameters<typeof sendVerificationEmail>[0]) => {
      try {
        setLoading(true)
        const result = await sendVerificationEmail(params)
        setSent(result?.id)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to send verification email'))
      }
    },
    [setLoading, setSent, setError]
  )

  /**
   * Send daily digest
   */
  const sendDigest = useCallback(
    async (params: Parameters<typeof sendDailyDigest>[0]) => {
      try {
        setLoading(true)
        const result = await sendDailyDigest(params)
        setSent(result?.id)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to send daily digest'))
      }
    },
    [setLoading, setSent, setError]
  )

  /**
   * Send alert notification
   */
  const sendAlert = useCallback(
    async (params: Parameters<typeof sendAlertNotification>[0]) => {
      try {
        setLoading(true)
        const result = await sendAlertNotification(params)
        setSent(result?.id)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to send alert'))
      }
    },
    [setLoading, setSent, setError]
  )

  return {
    ...state,
    sendWelcome,
    sendPasswordReset,
    sendVerification,
    sendDigest,
    sendAlert,
    reset,
  }
}
