import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { useAuth } from '../../context/AuthContext';
import { resolveImageSrc } from '../../utils/image';

const LINKS = [
  { to: '/', label: 'Home', icon: 'bi bi-house-fill' },
  { to: '/search', label: 'Search', icon: 'bi bi-search' },
  { to: '/wardrobe', label: 'Wardrobe', icon: 'bi bi-suitcase2' },
  { to: '/stylist', label: 'AI Stylist', icon: 'bi bi-stars' },
  { to: '/profile/edit', label: 'Settings', icon: 'bi bi-gear', end: true },
];

/** Main top navigation used on the Home page (closetly-nav markup). */
export function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, initial, avatarUrl, profile, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onClick = (event) => {
      if (!wrapRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    try {
      await logout();
    } catch (error) {
      console.error('Logout request failed; the local session was cleared.', error);
    } finally {
      navigate('/', { replace: true });
    }
  };

  return (
    <header className="navbar-wrap">
      <nav className="navbar navbar-expand-lg closetly-nav" aria-label="Main navigation">
        <div className="container-fluid px-4 px-lg-5">
          <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
            <div className="brand-mark">
              <img src="/assets/closetly-logo.png" alt="" className="brand-logo" />
            </div>
            <div>
              <div className="brand-name">Closetly</div>
              <div className="brand-tagline">Your style. Your wardrobe. Your way.</div>
            </div>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-label="Toggle navigation"
            aria-controls="mainNav"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <Icon className={mobileOpen ? 'bi bi-x-lg' : 'bi bi-list'} />
          </button>

          <div className={`navbar-collapse${mobileOpen ? ' show' : ''}`} id="mainNav">
            <div className="main-nav mx-auto">
              {LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/' || link.end}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className={link.icon} />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>

            {isAuthenticated ? (
              <div className={`profile-dropdown-wrap${menuOpen ? ' open' : ''}`} ref={wrapRef}>
                <button
                  className="profile-button"
                  type="button"
                  aria-label="Account menu"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={(event) => {
                    event.stopPropagation();
                    setMenuOpen((open) => !open);
                  }}
                >
                  <span className="avatar">
                    {avatarUrl ? (
                      <img src={resolveImageSrc(avatarUrl)} alt="" className="nav-avatar-img" />
                    ) : (
                      initial
                    )}
                  </span>
                  <Icon className="bi bi-chevron-down" />
                </button>
                <div className="profile-dropdown" role="menu">
                  <Link to="/profile" className="dropdown-item" role="menuitem" onClick={() => setMenuOpen(false)}>
                    <Icon className="bi bi-person" /> My Profile
                  </Link>
                  <div className="dropdown-divider" />
                  <button type="button" className="dropdown-item dd-logout" role="menuitem" onClick={handleLogout}>
                    <Icon className="bi bi-box-arrow-right" /> Logout
                  </button>
                </div>
                <span className="sr-only">{profile.email}</span>
              </div>
            ) : (
              <div className="closetly-guest-actions">
                <Link to="/login" className="btn-outline-custom">Log In</Link>
                <Link to="/signup" className="btn-primary-custom">Sign Up</Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
