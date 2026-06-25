/**
 * Logger Module
 * Structured logging with multiple levels and environment-aware configuration
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  data?: unknown
  error?: string
  stack?: string
}

const isDev = process.env.NODE_ENV === 'development'
const isTest = process.env.NODE_ENV === 'test'

/**
 * Format log entry as JSON
 */
function formatLog(entry: LogEntry): string {
  return JSON.stringify(entry)
}

/**
 * Logger singleton instance
 */
class Logger {
  private static instance: Logger

  private constructor() {}

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger()
    }
    return Logger.instance
  }

  /**
   * Log at debug level (development only)
   */
  debug(message: string, data?: unknown): void {
    if (isDev && !isTest) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'debug',
        message,
        data,
      }
      console.debug(formatLog(entry))
    }
  }

  /**
   * Log at info level
   */
  info(message: string, data?: unknown): void {
    if (!isTest) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'info',
        message,
        data,
      }
      console.log(formatLog(entry))
    }
  }

  /**
   * Log at warn level
   */
  warn(message: string, data?: unknown): void {
    if (!isTest) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'warn',
        message,
        data,
      }
      console.warn(formatLog(entry))
    }
  }

  /**
   * Log at error level
   */
  error(message: string, data?: unknown, error?: Error): void {
    if (!isTest) {
      const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level: 'error',
        message,
        data,
        error: error?.message,
        stack: error?.stack,
      }
      console.error(formatLog(entry))
    }
  }

  /**
   * Track performance metrics
   */
  performance(label: string, duration: number, data?: unknown): void {
    this.info(`Performance: ${label}`, {
      duration: `${duration}ms`,
      ...data,
    })
  }

  /**
   * Track API calls
   */
  api(method: string, endpoint: string, status: number, duration: number): void {
    this.info(`API: ${method} ${endpoint}`, {
      status,
      duration: `${duration}ms`,
    })
  }
}

export const logger = Logger.getInstance()

/**
 * Performance measurement utility
 */
export function measurePerformance<T>(
  label: string,
  fn: () => T | Promise<T>
): T | Promise<T> {
  const start = performance.now()
  const result = fn()

  if (result instanceof Promise) {
    return result
      .then((value) => {
        const duration = Math.round(performance.now() - start)
        logger.performance(label, duration)
        return value
      })
      .catch((error) => {
        const duration = Math.round(performance.now() - start)
        logger.error(`Performance: ${label}`, { duration: `${duration}ms` }, error)
        throw error
      })
  }

  const duration = Math.round(performance.now() - start)
  logger.performance(label, duration)
  return result
}

/**
 * Async error wrapper
 */
export function withErrorLogging<T extends (...args: unknown[]) => Promise<unknown>>(
  fn: T,
  context: string
): T {
  return (async (...args: unknown[]) => {
    try {
      return await fn(...args)
    } catch (error) {
      logger.error(`Error in ${context}`, {}, error instanceof Error ? error : new Error(String(error)))
      throw error
    }
  }) as T
}
