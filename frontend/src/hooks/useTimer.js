import { useState, useEffect, useRef, useCallback } from 'react';

export const useTimer = (initialTime, onTimeUp, warningTime = 300, criticalTime = 60) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isWarning, setIsWarning] = useState(false);
  const [isCritical, setIsCritical] = useState(false);
  const intervalRef = useRef(null);

 
  const formatTime = useCallback((seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  
  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  
  const reset = useCallback((newTime = initialTime) => {
    setTimeLeft(newTime);
    setIsRunning(false);
    setIsWarning(false);
    setIsCritical(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, [initialTime]);

  
  const addTime = useCallback((seconds) => {
    setTimeLeft(prev => prev + seconds);
  }, []);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          const newTime = prev - 1;
          
        
          if (newTime <= criticalTime && newTime > 0) {
            setIsCritical(true);
            setIsWarning(false);
          } else if (newTime <= warningTime && newTime > criticalTime) {
            setIsWarning(true);
            setIsCritical(false);
          } else {
            setIsWarning(false);
            setIsCritical(false);
          }

          // Time up
          if (newTime <= 0) {
            setIsRunning(false);
            if (onTimeUp) {
              onTimeUp();
            }
            return 0;
          }

          return newTime;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft, onTimeUp, warningTime, criticalTime]);

 
  const percentage = ((initialTime - timeLeft) / initialTime) * 100;

  return {
    timeLeft,
    formattedTime: formatTime(timeLeft),
    isRunning,
    isWarning,
    isCritical,
    percentage,
    start,
    pause,
    stop,
    reset,
    addTime
  };
};