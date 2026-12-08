import { Icon } from '../common/Icon';

/** Queued toast notifications, bottom-right, polite live region. */
export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="toast-viewport" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item ${toast.type}`}>
          <Icon
            className={toast.type === 'error' ? 'bi bi-exclamation-circle-fill' : 'bi bi-check-circle-fill'}
          />
          <span>{toast.message}</span>
          <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification">
            <Icon className="bi bi-x-lg" />
          </button>
        </div>
      ))}
    </div>
  );
}

export default ToastViewport;
