import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Icon } from './Icon';

/**
 * Route fallback rendered inside a layout. `custom` props let pages reuse
 * the same markup as search's empty state.
 */
export function PageLoader({ label = 'Loading…', className = '' }) {
  return (
    <div className={`page-loader ${className}`.trim()} role="status" aria-live="polite">
      <span className="page-loader-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/** Small inline spinner for buttons. */
export function Spinner() {
  return <span className="inline-spinner" aria-hidden="true" />;
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, retryLabel = 'Try again' }) {
  return (
    <div className="search-empty route-state" role="alert">
      <div className="search-empty-icon"><Icon className="bi bi-exclamation-circle" /></div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {onRetry && (
        <button type="button" className="btn-outline-custom route-state-action" onClick={onRetry}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, action, iconClassName = 'bi bi-inbox', className = 'search-empty', iconClass = 'search-empty-icon' }) {
  return (
    <div className={className}>
      <div className={iconClass}><Icon className={iconClassName} /></div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

export function NotFoundContent({ backHome = true }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="search-empty route-state">
      <div className="search-empty-icon"><Icon className="bi bi-search" /></div>
      <h2>Page not found</h2>
      <p>
        We couldn&apos;t find <code>{location.pathname}</code>. It may have moved, or the link is broken.
      </p>
      {backHome && (
        <button type="button" className="btn-primary-custom route-state-action" onClick={() => navigate('/')}>
          Back to Home
        </button>
      )}
    </div>
  );
}

export default PageLoader;
