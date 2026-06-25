/**
 * useAI Hook
 * React hook for AI-powered features with error handling and loading states
 * Task #18: OpenAI API Integration
 */

import { useState, useCallback } from 'react'
import {
  generateMenuRecommendations,
  forecastInventory,
  analyzeCostOptimization,
  optimizePricing,
  analyzeRecipe,
} from '@/lib/openai'
import { logger } from '@/lib/logger'

type AIFunction = 'menu' | 'inventory' | 'costOptimization' | 'pricing' | 'recipe'

interface AIState<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

interface UseAIReturn<T> extends AIState<T> {
  generateMenu: (data: Parameters<typeof generateMenuRecommendations>[0]) => Promise<void>
  forecastStock: (data: Parameters<typeof forecastInventory>[0]) => Promise<void>
  optimizeCosts: (data: Parameters<typeof analyzeCostOptimization>[0]) => Promise<void>
  optimizeMenu: (data: Parameters<typeof optimizePricing>[0]) => Promise<void>
  analyzeMenuRecipe: (data: Parameters<typeof analyzeRecipe>[0]) => Promise<void>
  reset: () => void
}

/**
 * Custom hook for AI operations
 * Manages loading, error, and data states for OpenAI API calls
 */
export function useAI<T = unknown>(): UseAIReturn<T> {
  const [state, setState] = useState<AIState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const setLoading = useCallback((loading: boolean) => {
    setState((prev) => ({ ...prev, loading }))
  }, [])

  const setData = useCallback((data: T) => {
    setState((prev) => ({ ...prev, data, error: null, loading: false }))
  }, [])

  const setError = useCallback((error: Error) => {
    logger.error('AI operation error', { error: error.message })
    setState((prev) => ({ ...prev, error, loading: false }))
  }, [])

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null })
  }, [])

  /**
   * Generate menu recommendations
   */
  const generateMenu = useCallback(
    async (data: Parameters<typeof generateMenuRecommendations>[0]) => {
      try {
        setLoading(true)
        const result = await generateMenuRecommendations(data)
        setData(result as T)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to generate menu recommendations'))
      }
    },
    [setLoading, setData, setError]
  )

  /**
   * Forecast inventory
   */
  const forecastStock = useCallback(
    async (data: Parameters<typeof forecastInventory>[0]) => {
      try {
        setLoading(true)
        const result = await forecastInventory(data)
        setData(result as T)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to forecast inventory'))
      }
    },
    [setLoading, setData, setError]
  )

  /**
   * Optimize costs
   */
  const optimizeCosts = useCallback(
    async (data: Parameters<typeof analyzeCostOptimization>[0]) => {
      try {
        setLoading(true)
        const result = await analyzeCostOptimization(data)
        setData(result as T)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to optimize costs'))
      }
    },
    [setLoading, setData, setError]
  )

  /**
   * Optimize pricing
   */
  const optimizeMenu = useCallback(
    async (data: Parameters<typeof optimizePricing>[0]) => {
      try {
        setLoading(true)
        const result = await optimizePricing(data)
        setData(result as T)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to optimize pricing'))
      }
    },
    [setLoading, setData, setError]
  )

  /**
   * Analyze recipe
   */
  const analyzeMenuRecipe = useCallback(
    async (data: Parameters<typeof analyzeRecipe>[0]) => {
      try {
        setLoading(true)
        const result = await analyzeRecipe(data)
        setData(result as T)
      } catch (error) {
        setError(error instanceof Error ? error : new Error('Failed to analyze recipe'))
      }
    },
    [setLoading, setData, setError]
  )

  return {
    ...state,
    generateMenu,
    forecastStock,
    optimizeCosts,
    optimizeMenu,
    analyzeMenuRecipe,
    reset,
  }
}

/**
 * Hook for multiple AI operations with caching
 */
export function useAIWithCache<T = unknown>(
  ttl: number = 5 * 60 * 1000 // 5 minutes default
) {
  const ai = useAI<T>()
  const [cache, setCache] = useState<Map<string, { data: T; timestamp: number }>>(new Map())

  const getCached = useCallback(
    async (key: string, fetcher: () => Promise<T>) => {
      const cached = cache.get(key)
      const now = Date.now()

      if (cached && now - cached.timestamp < ttl) {
        logger.debug('Using cached AI result', { key })
        ai.data as unknown as T
        return cached.data
      }

      const result = await fetcher()
      setCache((prev) => new Map(prev).set(key, { data: result, timestamp: now }))
      return result
    },
    [cache, ttl]
  )

  const clearCache = useCallback(() => {
    setCache(new Map())
  }, [])

  return {
    ...ai,
    getCached,
    clearCache,
  }
}
