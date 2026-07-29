import { useRef, useEffect, useState, useCallback } from 'react';

export const useBehaviorTracker = (sessionId, consecutiveWrong = 0) => {
  const ref = useRef(null);
  const [sessionLog, setSessionLog] = useState([]);
  
  // Ephemeral state for the current 5s window
  const keystrokesRef = useRef(0);
  const backspacesRef = useRef(0);
  const lastKeyTimeRef = useRef(Date.now());
  const maxPauseRef = useRef(0);
  const correctionBurstsRef = useRef(0);
  const recentBackspacesRef = useRef([]); // to detect bursts
  const tabSwitchesRef = useRef(0);
  const sessionStartTimeRef = useRef(Date.now());

  const resetWindow = useCallback(() => {
    keystrokesRef.current = 0;
    backspacesRef.current = 0;
    maxPauseRef.current = 0;
    correctionBurstsRef.current = 0;
    recentBackspacesRef.current = [];
    tabSwitchesRef.current = 0;
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleKeyDown = (e) => {
      const now = Date.now();
      const pause = now - lastKeyTimeRef.current;
      if (pause > maxPauseRef.current) {
        maxPauseRef.current = pause;
      }
      lastKeyTimeRef.current = now;

      if (e.key === 'Backspace') {
        backspacesRef.current += 1;
        
        // Detect bursts (3+ backspaces in <1s)
        recentBackspacesRef.current.push(now);
        recentBackspacesRef.current = recentBackspacesRef.current.filter(t => now - t <= 1000);
        if (recentBackspacesRef.current.length === 3) {
          correctionBurstsRef.current += 1;
        }
      } else if (e.key.length === 1) {
        // Only count actual printable characters
        keystrokesRef.current += 1;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        tabSwitchesRef.current += 1;
      }
    };

    el.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      el.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // 5 second snapshot interval
  useEffect(() => {
    const interval = setInterval(() => {
      const sessionElapsedMin = (Date.now() - sessionStartTimeRef.current) / 60000;
      
      const snapshot = {
        timestamp: Date.now(),
        typingSpeed: keystrokesRef.current / 5, // chars per second
        pauseDuration: maxPauseRef.current,
        backspaceCount: backspacesRef.current,
        correctionBursts: correctionBurstsRef.current,
        tabSwitches: tabSwitchesRef.current,
        consecutiveWrong,
        sessionElapsedMin
      };

      setSessionLog(prev => [...prev, snapshot]);
      resetWindow();
    }, 5000);

    return () => clearInterval(interval);
  }, [resetWindow, consecutiveWrong]);

  const getCurrentSnapshot = (isCorrect = null, confidenceRating = null, responseTimeMs = null) => {
    const sessionElapsedMin = (Date.now() - sessionStartTimeRef.current) / 60000;
    const snap = {
      timestamp: Date.now(),
      typingSpeed: keystrokesRef.current / 5,
      pauseDuration: maxPauseRef.current,
      backspaceCount: backspacesRef.current,
      correctionBursts: correctionBurstsRef.current,
      tabSwitches: tabSwitchesRef.current,
      consecutiveWrong,
      sessionElapsedMin
    };
    if (isCorrect !== null) snap.isCorrect = isCorrect;
    if (confidenceRating !== null) snap.confidenceRating = confidenceRating;
    if (responseTimeMs !== null) snap.responseTimeMs = responseTimeMs;
    return snap;
  };

  return { ref, currentSnapshot: getCurrentSnapshot, sessionLog, resetLog: () => setSessionLog([]) };
};
