import { useEffect, useRef, useState, useCallback } from 'react'

const CHANNEL_NAME = 'idle-timer-channel'

const bc =
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel(CHANNEL_NAME)
    : null

export interface UseIdleTimerOptions {
  timeout?: number // Time until idle
  warningTime?: number // Time before idle to fire warning
  onIdle?: () => void
  onActive?: () => void
  onWarning?: () => void
  throttleDelay?: number
  timerId?: string
}

export function useIdleTimer({
  timeout = 5 * 60 * 1000, // default 5 minutes
  warningTime = 60 * 1000, // default 1 minute
  onIdle,
  onActive,
  onWarning,
  throttleDelay = 1000,
}: UseIdleTimerOptions) {
  const [isIdle, setIsIdle] = useState(false)
  const [lastActive, setLastActive] = useState(Date.now())

  const idleTimer = useRef<NodeJS.Timeout | null>(null)
  const warningTimer = useRef<NodeJS.Timeout | null>(null)
  const lastEventTime = useRef(0)

  const broadcast = (type: string) => {
    bc?.postMessage({ type, timestamp: Date.now() })
  }

  const goIdle = useCallback(() => {
    if (!isIdle) {
      setIsIdle(true)
      onIdle?.()
      broadcast('idle')

      if (idleTimer.current) clearTimeout(idleTimer.current)
      if (warningTimer.current) clearTimeout(warningTimer.current)
    }
  }, [isIdle, onIdle])

  const goActive = useCallback(() => {
    if (isIdle) {
      setIsIdle(false)
      onActive?.()
      broadcast('active')
      startTimers()
    }
  }, [isIdle, onActive])

  const startTimers = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current)
    if (warningTimer.current) clearTimeout(warningTimer.current)

    const now = Date.now()
    setLastActive(now)

    const timeToWarning = timeout - warningTime

    if (warningTime > 0 && timeToWarning > 0) {
      warningTimer.current = setTimeout(() => {
        onWarning?.()
        broadcast('warning')
      }, timeToWarning)
    }

    idleTimer.current = setTimeout(() => {
      goIdle()
    }, timeout)
  }, [timeout, warningTime, onWarning, goIdle])

  const handleActivity = (e: Event) => {
    const now = Date.now()
    if (now - lastEventTime.current < throttleDelay) return
    lastEventTime.current = now

    if (isIdle) {
      goActive()
      return
    }

    if (
      e.type === 'visibilitychange' &&
      document.visibilityState === 'hidden'
    ) {
      goIdle()
      return
    }

    if (e.type === 'blur') {
      goIdle()
      return
    }

    startTimers()
  }

  // Manual reset
  const reset = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current)
    if (warningTimer.current) clearTimeout(warningTimer.current)

    setIsIdle(false)
    setLastActive(Date.now())
    startTimers()
  }, [startTimers])

  useEffect(() => {
    const now = Date.now()
    const timeSinceLastActive = now - lastActive
    if (timeSinceLastActive >= timeout) {
      goIdle()
    } else {
      startTimers()
    }

    const events = [
      'mousemove',
      'mousedown',
      'keypress',
      'touchstart',
      'scroll',
      'visibilitychange',
      'blur',
      'focus',
    ]

    events.forEach((event) => {
      window.addEventListener(event, handleActivity, true)
    })

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity, true)
      })
      if (idleTimer.current) clearTimeout(idleTimer.current)
      if (warningTimer.current) clearTimeout(warningTimer.current)
      bc?.close()
    }
  }, [])

  useEffect(() => {
    if (!bc) return

    const listener = (e: MessageEvent) => {
      const { type } = e.data
      if (type === 'idle') {
        setIsIdle(true)
        onIdle?.()
      } else if (type === 'active') {
        setIsIdle(false)
        onActive?.()
      } else if (type === 'warning') {
        onWarning?.()
      }
    }

    bc.addEventListener('message', listener)
    return () => {
      bc.removeEventListener('message', listener)
    }
  }, [onIdle, onActive, onWarning])

  return {
    isIdle,
    lastActive,
    reset,
  }
}
