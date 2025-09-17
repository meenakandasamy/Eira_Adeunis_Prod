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
}

/**
 * useAdvancedIdleTimer is a hook that provides an advanced idle timer.
 * It takes care of visibility changes, blur and focus events, and
 * provides a throttled activity handler.
 *
 * @param {UseAdvancedIdleTimerOptions} options
 * @param {number} options.timeout - The time in milliseconds until the user is considered idle (default: 5 minutes).
 * @param {number} options.warningTime - The time in milliseconds before the user is considered idle (default: 1 minute).
 * @param {function} options.onIdle - The function to be called when the user is considered idle.
 * @param {function} options.onActive - The function to be called when the user is considered active.
 * @param {function} options.onWarning - The function to be called when the user is approaching idle.
 * @param {number} options.throttleDelay - The time in milliseconds to throttle events (default: 1 second).
 * @returns {{ isIdle: boolean, lastActive: number }}
 */
export function useIdleTimer({
  timeout = 5 * 60 * 1000,
  warningTime = 60 * 1000,
  onIdle,
  onActive,
  onWarning,
  throttleDelay = 1000,
}: UseIdleTimerOptions) {
  const [isIdle, setIsIdle] = useState(false)
  const [lastActive, setLastActive] = useState(Date.now())

  /**
   * The idle timer. If null, the timer is not running.
   */
  const idleTimer = useRef<NodeJS.Timeout | null>(null)

  /**
   * The warning timer. If null, the timer is not running.
   */
  const warningTimer = useRef<NodeJS.Timeout | null>(null)

  /**
   * The last event time. Used for throttling events.
   */
  const lastEventTime = useRef(0)

  /**
   * The throttled activity handler.
   * It will be called when an event is triggered.
   * It will throttle the events and call the idle or active handlers.
   * @param {Event} e - The event object.
   */
  const handleActivity = (e: Event) => {
    const now = Date.now()

    // Throttle events
    // If the time difference between the last event and the current event
    // is less than the throttle delay, return immediately.
    if (now - lastEventTime.current < throttleDelay) return
    lastEventTime.current = now

    // Handle specific event types
    // If the visibility state changes to 'hidden', mark the user as idle.
    if (
      e.type === 'visibilitychange' &&
      document.visibilityState === 'hidden'
    ) {
      goIdle()
      return
    }

    // If the event type is 'blur', mark the user as idle.
    if (e.type === 'blur') {
      goIdle()
      return
    }

    // If the event type is 'focus', mark the user as active.
    if (e.type === 'focus') {
      goActive()
      return
    }

    // If already idle, mark active
    if (isIdle) {
      goActive()
    }

    startTimers()
  }

  /**
   * Marks the user as idle.
   * This function will be called when the user is deemed to be idle.
   * It will set the `isIdle` state to true and call the `onIdle` callback.
   * It will also broadcast an 'idle' event to the channel.
   */
  const goIdle = () => {
    if (!isIdle) {
      setIsIdle(true)
      onIdle?.()
      broadcast('idle')
    }
  }

  /**
   * Marks the user as active.
   * This function will be called when the user is deemed to be active.
   * It will set the `isIdle` state to false and call the `onActive` callback.
   * It will also broadcast an 'active' event to the channel.
   */
  const goActive = () => {
    if (isIdle) {
      setIsIdle(false)
      /**
       * The callback function for when the user is marked as active.
       */
      onActive?.()
      /**
       * Broadcast an 'active' event to the channel.
       */
      broadcast('active')
    }
  }

  /**
   * Broadcasts an event to the channel.
   * @param {string} type The type of the event to broadcast.
   */
  const broadcast = (type: string) => {
    if (bc) {
      /**
       * The channel to which the event will be broadcast.
       */
      bc.postMessage({
        /**
         * The type of the event to broadcast.
         */
        type,
        /**
         * The timestamp of the event to broadcast.
         */
        timestamp: Date.now(),
      })
    }
  }

  /**
   * Starts the idle and warning timers.
   * If the timers are already running, they will be cleared and restarted.
   */
  const startTimers = () => {
    // Clear any existing timers
    if (idleTimer.current) clearTimeout(idleTimer.current)
    if (warningTimer.current) clearTimeout(warningTimer.current)

    // Get the current timestamp
    const now = Date.now()

    // Set the last active timestamp
    setLastActive(now)

    // Calculate the time to warning
    const timeToWarning = timeout - warningTime

    // If the warning time is greater than 0, start the warning timer
    if (warningTime > 0 && timeToWarning > 0) {
      warningTimer.current = setTimeout(() => {
        // Call the on warning callback
        onWarning?.()
        // Broadcast a warning event
        broadcast('warning')
      }, timeToWarning)
    }

    // Start the idle timer
    idleTimer.current = setTimeout(() => {
      // Mark the user as idle
      goIdle()
    }, timeout)
  }

  // Attach all event listeners
  useEffect(() => {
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

    // Kick off timers on mount
    startTimers()

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity, true)
      })
      if (idleTimer.current) clearTimeout(idleTimer.current)
      if (warningTimer.current) clearTimeout(warningTimer.current)
      bc?.close()
    }
  }, [])

  // Cross-tab listener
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
