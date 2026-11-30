/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export interface Toast { id: string; type: 'success' | 'error' | 'info'; title: string; message?: string; correlationId?: string }
interface NotificationContextValue {
  toasts: Toast[];
  notify: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const dismiss = useCallback((id: string) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const notify = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((items) => [...items, { ...toast, id }]);
    window.setTimeout(() => dismiss(id), 7000);
  }, [dismiss]);

  useEffect(() => {
    const handler = (event: Event) => notify((event as CustomEvent<Omit<Toast, 'id'>>).detail);
    window.addEventListener('pathfinder-notification', handler);
    return () => window.removeEventListener('pathfinder-notification', handler);
  }, [notify]);

  return <NotificationContext.Provider value={{ toasts, notify, dismiss }}>{children}</NotificationContext.Provider>;
}

export function useNotifications(): NotificationContextValue {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications debe usarse dentro de NotificationProvider');
  return context;
}
