import { useNotifications } from '../context/NotificationContext';

export function ToastContainer() {
  const { toasts, dismiss } = useNotifications();
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <article className={`toast toast-${toast.type}`} key={toast.id}>
          <button type="button" className="toast-close" onClick={() => dismiss(toast.id)} aria-label="Cerrar">×</button>
          <strong>{toast.title}</strong>
          {toast.message && <p>{toast.message}</p>}
          {toast.correlationId && <small>Correlación: {toast.correlationId}</small>}
        </article>
      ))}
    </div>
  );
}
