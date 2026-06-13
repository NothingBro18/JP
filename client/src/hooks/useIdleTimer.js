import { useState, useEffect, useRef, useCallback } from 'react';

const DEFAULT_IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const WARNING_BEFORE_MS = 60 * 1000; // 60 seconds

const ACTIVITY_EVENTS = [
  'mousedown',
  'mousemove',
  'keydown',
  'scroll',
  'touchstart',
  'click',
];

/**
 * useIdleTimer - Tracks user activity and reports idle state.
 *
 * @param {Object} options
 * @param {number} options.timeout - Idle timeout in ms (default: 30 min)
 * @param {Function} options.onIdle - Callback when user goes idle
 * @param {boolean} options.enabled - Whether the timer is active (default: true)
 * @returns {Object} { isIdle, showWarning, lastActivity, resetTimer }
 */
export function useIdleTimer({
  timeout = DEFAULT_IDLE_TIMEOUT_MS,
  onIdle,
  enabled = true,
} = {}) {
  const [isIdle, setIsIdle] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [showWarning, setShowWarning] = useState(false);

  const idleTimerRef = useRef(null);
  const warningTimerRef = useRef(null);
  const isIdleRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (warningTimerRef.current) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
  }, []);

  const startTimers = useCallback(() => {
    clearTimers();

    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true);
    }, Math.max(0, timeout - WARNING_BEFORE_MS));

    idleTimerRef.current = setTimeout(() => {
      isIdleRef.current = true;
      setIsIdle(true);
      if (onIdle) onIdle();
    }, timeout);
  }, [timeout, onIdle, clearTimers]);

  const handleActivity = useCallback(() => {
    const now = Date.now();
    setLastActivity(now);

    if (isIdleRef.current) {
      isIdleRef.current = false;
      setIsIdle(false);
      setShowWarning(false);
    }

    startTimers();
  }, [startTimers]);

  useEffect(() => {
    if (!enabled) {
      clearTimers();
      setIsIdle(false);
      setShowWarning(false);
      isIdleRef.current = false;
      return;
    }

    // Attach activity listeners with passive flag for performance
    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    startTimers();

    return () => {
      ACTIVITY_EVENTS.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
      clearTimers();
    };
  }, [enabled, handleActivity, startTimers, clearTimers]);

  const resetTimer = useCallback(() => {
    handleActivity();
  }, [handleActivity]);

  return {
    isIdle,
    showWarning,
    lastActivity,
    resetTimer,
  };
}
