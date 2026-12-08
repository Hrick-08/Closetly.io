import { usePageTitle } from '../hooks/usePageTitle';
import { Icon } from '../components/common/Icon';

export default function NotFound() {
  usePageTitle('404 - Not Found');
  return (
    <div className="search-empty route-state" style={{ margin: '100px auto', maxWidth: '600px', textAlign: 'center' }}>
      <div className="search-empty-icon"><Icon className="bi bi-search" size={48} /></div>
      <h2 style={{ marginTop: '20px' }}>404 - Page Not Found</h2>
      <p>The page you are looking for doesn't exist or has been moved.</p>
      <a href="/" className="btn-primary-custom" style={{ display: 'inline-block', marginTop: '20px', textDecoration: 'none' }}>
        Back to Home
      </a>
    </div>
  );
}
