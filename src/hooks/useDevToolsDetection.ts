import { useState, useEffect, useCallback } from 'react';

/**
 * Check if the current device is mobile/tablet
 */
const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  
  // Check for touch capability and screen size
  const hasTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 1024;
  
  // Check user agent for mobile indicators
  const mobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  
  return (hasTouchScreen && isSmallScreen) || mobileUserAgent;
};

/**
 * Hook to detect if browser DevTools is open.
 * Disabled on mobile devices to prevent false positives.
 */
export const useDevToolsDetection = () => {
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);

  const detect = useCallback(() => {
    // Skip detection on mobile devices - they don't have accessible DevTools
    if (isMobileDevice()) {
      setIsDevToolsOpen(false);
      return;
    }

    const threshold = 160;
    
    // Method 1: Window size difference (works for docked DevTools)
    const widthThreshold = window.outerWidth - window.innerWidth > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight > threshold;
    
    if (widthThreshold || heightThreshold) {
      setIsDevToolsOpen(true);
      return;
    }

    setIsDevToolsOpen(false);
  }, []);

  useEffect(() => {
    // Skip all detection on mobile
    if (isMobileDevice()) {
      setIsDevToolsOpen(false);
      return;
    }

    // Initial check
    detect();

    // Check on resize (DevTools docking/undocking)
    const handleResize = () => {
      detect();
    };

    // Periodic check for undocked DevTools
    const interval = setInterval(detect, 1000);

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(interval);
    };
  }, [detect]);

  return isDevToolsOpen;
};
