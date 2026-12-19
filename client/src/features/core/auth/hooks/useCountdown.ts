import { useCallback, useEffect, useRef, useState } from "react";

export function useCountdown() {
  const deadlineRef = useRef(0);

  const [deadline, setDeadline] = useState(0);

  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const start = useCallback((seconds: number) => {
    if (
      !Number.isSafeInteger(seconds) ||
      seconds < 0 ||
      seconds > Math.floor((Number.MAX_SAFE_INTEGER - Date.now()) / 1000)
    ) {
      return;
    }

    const nextDeadline = seconds === 0 ? 0 : Date.now() + seconds * 1000;

    deadlineRef.current = nextDeadline;

    setDeadline(nextDeadline);

    setRemainingSeconds(seconds);
  }, []);

  const reset = useCallback(() => {
    deadlineRef.current = 0;

    setDeadline(0);

    setRemainingSeconds(0);
  }, []);

  const isBlocked = useCallback(() => {
    return deadlineRef.current > Date.now();
  }, []);

  useEffect(() => {
    if (deadline === 0) {
      return;
    }

    function updateRemaining() {
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );

      setRemainingSeconds(remaining);

      if (remaining === 0) {
        deadlineRef.current = 0;
        setDeadline(0);
      }
    }

    updateRemaining();

    const intervalId = window.setInterval(updateRemaining, 250);

    document.addEventListener("visibilitychange", updateRemaining);

    return () => {
      window.clearInterval(intervalId);

      document.removeEventListener("visibilitychange", updateRemaining);
    };
  }, [deadline]);

  return {
    remainingSeconds,
    isActive: remainingSeconds > 0,
    isBlocked,
    start,
    reset,
  };
}
