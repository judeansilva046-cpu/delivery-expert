/**
 * usePWA Hook
 * React hook for Progressive Web App features
 * Handles service worker registration, push notifications, install prompts
 * Task #28: PWA Implementation
 */

import { useEffect, useState, useCallback } from 'react'
import { logger } from '@/lib/logger'

interface PWAState {
  isInstalled: boolean
  isInstallable: boolean
  isOnline: boolean
  showInstallPrompt: boolean
  deferredPrompt: BeforeInstallPromptEvent | null
}

interface UsePWAReturn extends PWAState {
  installApp: () => Promise<void>
  dismissInstallPrompt: () => void
  enableNotifications: () => Promise<boolean>
  disableNotifications: () => Promise<boolean>
  notificationsEnabled: boolean
  clearCache: () => Promise<void>
  getUpdateStatus: () => Promise<'up-to-date' | 'update-available' | 'error'>
}

/**
 * Custom hook for PWA features
 * Manages service worker, install prompts, notifications, and offline state
 */
export function usePWA(): UsePWAReturn {
  const [state, setState] = useState<PWAState>({
    isInstalled: false,
    isInstallable: false,
    isOnline: typeof navigator !== 'undefined' && navigator.onLine,
    showInstallPrompt: false,
    deferredPrompt: null,
  })

  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  /**
   * Initialize PWA features on mount
   */
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Check if app is installed
    const isInstalled =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    setState((prev) => ({ ...prev, isInstalled }))

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/service-worker.js', { scope: '/' })
        .then((registration) => {
          logger.info('Service Worker registered', { scope: registration.scope })

          // Check for updates periodically
          setInterval(() => {
            registration.update()
          }, 60000) // Check every minute
        })
        .catch((error) => {
          logger.error('Service Worker registration failed', {}, error instanceof Error ? error : new Error(String(error)))
        })
    }

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      const promptEvent = e as BeforeInstallPromptEvent
      setState((prev) => ({
        ...prev,
        isInstallable: true,
        showInstallPrompt: true,
        deferredPrompt: promptEvent,
      }))
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // Listen for app installed event
    const handleAppInstalled = () => {
      logger.info('PWA app installed')
      setState((prev) => ({
        ...prev,
        isInstalled: true,
        showInstallPrompt: false,
        deferredPrompt: null,
      }))
    }

    window.addEventListener('appinstalled', handleAppInstalled)

    // Listen for online/offline status
    const handleOnline = () => {
      setState((prev) => ({ ...prev, isOnline: true }))
      logger.info('Application is back online')
    }

    const handleOffline = () => {
      setState((prev) => ({ ...prev, isOnline: false }))
      logger.info('Application is offline')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Check notification permission
    if ('Notification' in window) {
      setNotificationsEnabled(Notification.permission === 'granted')
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  /**
   * Install app
   */
  const installApp = useCallback(async () => {
    const { deferredPrompt } = state

    if (!deferredPrompt) {
      logger.warn('Install prompt not available')
      return
    }

    try {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice

      if (outcome === 'accepted') {
        logger.info('User accepted install prompt')
        setState((prev) => ({
          ...prev,
          showInstallPrompt: false,
          deferredPrompt: null,
        }))
      } else {
        logger.info('User dismissed install prompt')
      }
    } catch (error) {
      logger.error('Install prompt failed', {}, error instanceof Error ? error : new Error(String(error)))
    }
  }, [state])

  /**
   * Dismiss install prompt
   */
  const dismissInstallPrompt = useCallback(() => {
    setState((prev) => ({ ...prev, showInstallPrompt: false }))
  }, [])

  /**
   * Enable push notifications
   */
  const enableNotifications = useCallback(async () => {
    try {
      if (!('Notification' in window)) {
        throw new Error('Notifications not supported')
      }

      if (Notification.permission === 'granted') {
        setNotificationsEnabled(true)
        return true
      }

      if (Notification.permission === 'denied') {
        throw new Error('Notification permission denied')
      }

      const permission = await Notification.requestPermission()

      if (permission === 'granted') {
        // Subscribe to push notifications
        if ('serviceWorker' in navigator && 'PushManager' in window) {
          const registration = await navigator.serviceWorker.ready
          const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
          })

          // Send subscription to backend
          await fetch('/api/notifications/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subscription),
          })
        }

        setNotificationsEnabled(true)
        logger.info('Notifications enabled')
        return true
      }

      return false
    } catch (error) {
      logger.error('Failed to enable notifications', {}, error instanceof Error ? error : new Error(String(error)))
      return false
    }
  }, [])

  /**
   * Disable push notifications
   */
  const disableNotifications = useCallback(async () => {
    try {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        const registration = await navigator.serviceWorker.ready
        const subscription = await registration.pushManager.getSubscription()

        if (subscription) {
          await subscription.unsubscribe()

          // Notify backend
          await fetch('/api/notifications/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subscription),
          })
        }
      }

      setNotificationsEnabled(false)
      logger.info('Notifications disabled')
      return true
    } catch (error) {
      logger.error('Failed to disable notifications', {}, error instanceof Error ? error : new Error(String(error)))
      return false
    }
  }, [])

  /**
   * Clear service worker cache
   */
  const clearCache = useCallback(async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready
        registration.active?.postMessage({ type: 'CLEAR_CACHE' })
        logger.info('Cache cleared')
      }
    } catch (error) {
      logger.error('Failed to clear cache', {}, error instanceof Error ? error : new Error(String(error)))
    }
  }, [])

  /**
   * Get service worker update status
   */
  const getUpdateStatus = useCallback(async () => {
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistrations()

        for (const reg of registration) {
          if (reg.waiting) {
            return 'update-available'
          }
        }

        return 'up-to-date'
      }

      return 'error'
    } catch (error) {
      logger.error('Failed to check update status', {}, error instanceof Error ? error : new Error(String(error)))
      return 'error'
    }
  }, [])

  return {
    ...state,
    notificationsEnabled,
    installApp,
    dismissInstallPrompt,
    enableNotifications,
    disableNotifications,
    clearCache,
    getUpdateStatus,
  }
}

/**
 * Hook for background sync
 */
export function useBackgroundSync() {
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncError, setSyncError] = useState<Error | null>(null)

  const triggerSync = useCallback(async () => {
    try {
      setIsSyncing(true)
      setSyncError(null)

      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        const registration = await navigator.serviceWorker.ready
        await (registration.sync as any).register('sync-requests')
        logger.info('Background sync triggered')
      }
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error))
      setSyncError(err)
      logger.error('Background sync failed', {}, err)
    } finally {
      setIsSyncing(false)
    }
  }, [])

  return {
    isSyncing,
    syncError,
    triggerSync,
  }
}
