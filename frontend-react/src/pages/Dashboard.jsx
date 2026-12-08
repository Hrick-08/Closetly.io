import { usePageTitle } from '../hooks/usePageTitle';
import { useAuth } from '../context/AuthContext';
import { useWardrobe } from '../context/WardrobeContext';
import { Icon } from '../components/common/Icon';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  usePageTitle('Dashboard');
  const { profile } = useAuth();
  const { stats } = useWardrobe();

  return (
    <div className="app-shell">
      <main className="container-fluid py-5 px-4 px-lg-5">
        <div className="row g-4">
          <div className="col-12 col-md-4">
            <div className="profile-card" style={{ background: '#fff', padding: '30px', borderRadius: '18px', border: '1px solid var(--border)' }}>
              <div className="text-center mb-4">
                <div className="avatar" style={{ margin: '0 auto', width: '80px', height: '80px', fontSize: '32px' }}>
                  {profile.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <h3 className="mt-3">{profile.name || 'User'}</h3>
                <p className="text-muted">{profile.email}</p>
              </div>
              <Link to="/profile" className="btn-primary-custom w-100" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
                View Full Profile
              </Link>
            </div>
          </div>
          <div className="col-12 col-md-8">
            <div className="row g-4">
              <div className="col-12 col-md-6">
                <div className="profile-card" style={{ background: '#fff', padding: '24px', borderRadius: '18px', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <Icon className="bi bi-suitcase2" size={32} style={{ color: 'var(--brown)' }} />
                  <h2 className="mt-3">{stats.totalItems}</h2>
                  <p className="text-muted">Items in Wardrobe</p>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="profile-card" style={{ background: '#fff', padding: '24px', borderRadius: '18px', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <Icon className="bi bi-stars" size={32} style={{ color: 'var(--brown)' }} />
                  <h2 className="mt-3">{stats.categoryStats.length}</h2>
                  <p className="text-muted">Categories Covered</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
