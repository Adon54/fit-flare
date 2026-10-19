'use client';

import { useEffect, useState } from 'react';
import { useErrorStore } from '../lib/error';

import '../styles/error.css';

export default function ErrorToast() {
  const error = useErrorStore((state) => state.error);
  const clearError = useErrorStore((state) => state.clearError);

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!error) return;

    // Start the entrance animation
    setIsVisible(true);

    // Keep it visible for 3 seconds
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(hideTimer);
  }, [error]);

  useEffect(() => {
    // Wait for the exit animation to finish
    if (!isVisible && error) {
      const clearTimer = setTimeout(() => {
        clearError();
      }, 400);
      return () => clearTimeout(clearTimer);
    }
  }, [isVisible, error, clearError]);

  if (!error) return null;

  return (
    <div className={`error-toast-wrapper`}>
      <div
        className={`error-toast  ${
          isVisible ? 'error-toast-visible' : 'error-toast-hidden'
        }`}
      >
        <div className="error-toast-icon">!</div>

        <p className="error-toast-message">{error}</p>

        <button
          className="error-toast-close"
          onClick={() => setIsVisible(false)}
          aria-label="Close error"
        >
          ×
        </button>
      </div>
    </div>
  );
}
