import { useEffect, useRef, useState } from 'react'

/**
 * The name of the broadcast channel used by useAdvancedIdleTimer.
 * @constant
 */
const CHANNEL_NAME = 'idle-timer-channel'

/**
 * The broadcast channel used by useAdvancedIdleTimer.
 * @type {BroadcastChannel | null}
 * @default null
 */
const bc =
  /**
   * If BroadcastChannel is available, use it to broadcast events.
   * Otherwise, use null to indicate that events are not being broadcast.
   */
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel(CHANNEL_NAME)
    : null

/**
 * Options for useAdvancedIdleTimer.
 * @typedef {Object} UseAdvancedIdleTimerOptions
 * @property {number} [timeout=30000] - The time in milliseconds until the user is considered idle.
 * @property {number} [warningTime=15000] - The time in milliseconds before the user is considered idle.
 * @property {function} [onIdle] - The function to be called when the user is considered idle.
 * @property {function} [onActive] - The function to be called when the user is considered active.
 * @property {function} [onWarning] - The function to be called when the user is approaching idle.
 * @property {number} [throttleDelay=500] - The time in milliseconds to throttle events.
 * @property {string} [timerId] - The ID of the timer.
 */
export interface UseIdleTimerOptions {
  /**
   * The time in milliseconds until the user is considered idle.
   * @default 30000
   */
  timeout?: number

  /**
   * The time in milliseconds before the user is considered idle.
   * @default 15000
   */
  warningTime?: number

  /**
   * The function to be called when the user is considered idle.
   */
  onIdle?: () => void

  /**
   * The function to be called when the user is considered active.
   */
  onActive?: () => void

  /**
   * The function to be called when the user is approaching idle.
   */
  onWarning?: () => void

  /**
   * The time in milliseconds to throttle events.
   * @default 500
   */
  throttleDelay?: number

  /**
   * The ID of the timer.
   */
  timerId?: string
}

/**
 * useIdleTimer is a hook that provides an advanced idle timer.
 * It takes care of visibility changes, blur and focus events, and
 * provides a throttled activity handler.
 *
 * @param {UseIdleTimerOptions} options
 * @param {number} options.timeout - The time in milliseconds until the user is considered idle (default: 5 minutes).
 * @param {number} options.warningTime - The time in milliseconds before the user is considered idle (default: 1 minute).
 * @param {function} options.onIdle - The function to be called when the user is considered idle.
 * @param {function} options.onActive - The function to be called when the user is considered active.
 * @param {function} options.onWarning - The function to be called when the user is approaching idle.
 * @param {number} options.throttleDelay - The time in milliseconds to throttle events (default: 1 second).
 * @param {string} options.timerId - The ID of the timer (default: 'default-idle-timer').
 * @returns {{ isIdle: boolean, lastActive: number }}
 */
export function useIdleTimer({
  timeout = 5 * 60 * 1000,
  warningTime = 60 * 1000,
  onIdle,
  onActive,
  onWarning,
  throttleDelay = 1000,
  timerId = 'default-idle-timer',
}: UseIdleTimerOptions) {
  const [isIdle, setIsIdle] = useState(false)
  const [lastActive, setLastActive] = useState(() => {
    const stored = sessionStorage.getItem(`${timerId}:lastActive`)
    return stored ? parseInt(stored, 10) : Date.now()
  })

  const idleTimer = useRef<NodeJS.Timeout | null>(null)
  const warningTimer = useRef<NodeJS.Timeout | null>(null)
  const lastEventTime = useRef(0)

  /**
   * Saves the last active time to the session storage.
   * @param {number} time - The last active time in milliseconds.
   */
  const saveLastActive = (time: number) => {
    /**
     * The key to store the last active time in the session storage.
     * It is in the format of '${timerId}:lastActive'.
     */
    const key = `${timerId}:lastActive`
    /**
     * Saves the last active time to the session storage.
     */
    sessionStorage.setItem(key, time.toString())
    /**
     * Updates the last active time state.
     */
    setLastActive(time)
  }

  /**
   * Handles activity events. It checks if the event is a visibility change,
   * blur or focus event. If the event is a visibility change and the document
   * is hidden, it triggers the idle timer. If the event is a blur or focus event,
   * it triggers the idle timer. If the event is a focus event and the user is
   * currently idle, it triggers the active timer.
   *
   * @param {Event} e - The event object.
   */
  const handleActivity = (e: Event) => {
    const now = Date.now()
    if (now - lastEventTime.current < throttleDelay) return
    lastEventTime.current = now

    // If the event is a visibility change and the document is hidden, trigger the idle timer.
    if (
      e.type === 'visibilitychange' &&
      document.visibilityState === 'hidden'
    ) {
      goIdle()
      return
    }

    // If the event is a blur or focus event, trigger the idle timer.
    if (e.type === 'blur') {
      goIdle()
      return
    }

    // If the event is a focus event and the user is currently idle, trigger the active timer.
    if (e.type === 'focus' && isIdle) {
      goActive()
      return
    }

    // Start the timers if they haven't been started yet.
    startTimers()
  }

  /**
   * Sets the idle state to true and triggers the onIdle callback.
   * Broadcasts an 'idle' event to the channel.
   */
  const goIdle = () => {
    /**
     * If the user is not currently idle, set the idle state to true,
     * trigger the onIdle callback, and broadcast an 'idle' event.
     */
    if (!isIdle) {
      setIsIdle(true)
      onIdle?.()
      broadcast('idle')
    }
  }

  /**
   * Sets the idle state to false and triggers the onActive callback.
   * Broadcasts an 'active' event to the channel.
   */
  const goActive = () => {
    /**
     * If the user is currently idle, set the idle state to false,
     * trigger the onActive callback, and broadcast an 'active' event.
     */
    if (isIdle) {
      setIsIdle(false)
      onActive?.()
      broadcast('active')
    }
  }

  /**
   * Broadcasts an event to the channel.
   * @param {string} type - The type of the event.
   * @example
   * broadcast('idle')
   */
  const broadcast = (type: string) => {
    /**
     * The broadcast channel used by the useIdleTimer hook.
     * @type {BroadcastChannel | null}
     * @default null
     */
    const channel = bc

    if (channel) {
      channel.postMessage({ type, timestamp: Date.now() })
    }
  }

  /**
   * Starts the idle and warning timers.
   * Clears any existing timers and starts new ones.
   */
  const startTimers = () => {
    // Clear any existing timers
    if (idleTimer.current) clearTimeout(idleTimer.current)
    if (warningTimer.current) clearTimeout(warningTimer.current)

    // Save the current time as the last active time
    const now = Date.now()
    saveLastActive(now)

    // Calculate the time until the warning should be triggered
    const timeToWarning = timeout - warningTime

    // If the warning time is greater than 0 and the time until the warning is greater than 0
    if (warningTime > 0 && timeToWarning > 0) {
      // Set the warning timer to trigger the onWarning callback and broadcast a 'warning' event
      warningTimer.current = setTimeout(() => {
        onWarning?.()
        broadcast('warning')
      }, timeToWarning)
    }

    // Set the idle timer to trigger the goIdle function and broadcast an 'idle' event
    idleTimer.current = setTimeout(() => {
      goIdle()
    }, timeout)
  }

  // Attach listeners and calculate state on mount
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
  }, []) // empty deps — only mount once

  // Listen to other tabs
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
    return () => bc.removeEventListener('message', listener)
  }, [onIdle, onActive, onWarning])

  return {
    isIdle,
    lastActive,
  }
}
