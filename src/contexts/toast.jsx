import React, { createContext, useContext, useCallback, useState, useRef } from 'react';
import ToastContainer from '../components/ui/Toast.jsx';

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    (message, options = {}) => {
      const id = ++idCounter;
      setToasts((current) => [...current, { id, message, variant: options.variant || 'info' }]);
      const duration = options.duration ?? 4000;
      if (duration > 0) {
        timers.current.set(id, setTimeout(() => removeToast(id), duration));
      }
      return id;
    },
    [removeToast]
  );

  const toast = {
    show: showToast,
    success: (message, options) => showToast(message, { ...options, variant: 'success' }),
    error: (message, options) => showToast(message, { ...options, variant: 'error' }),
    info: (message, options) => showToast(message, { ...options, variant: 'info' }),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}

export default ToastContext;
