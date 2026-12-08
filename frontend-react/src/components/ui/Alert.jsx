import { Icon } from '../common/Icon';

const ICONS = {
  success: 'bi bi-check-circle-fill',
  error: 'bi bi-exclamation-circle-fill',
  info: 'bi bi-info-circle',
};

/**
 * Inline alert banner (replaces the `.search-alert` / `.wb-alert` divs).
 * Render inside an `aria-live="polite"` region or use `role="alert"`.
 */
export function Alert({ type = 'error', children, className = 'search-alert', onDismiss, hidden = false }) {
  if (hidden || !children) return null;
  return (
    <div className={`${className} ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon className={ICONS[type] || ICONS.info} />
      <span>{children}</span>
      {onDismiss && (
        <button type="button" className="alert-dismiss" onClick={onDismiss} aria-label="Dismiss message">
          <Icon className="bi bi-x-lg" />
        </button>
      )}
    </div>
  );
}

export default Alert;
