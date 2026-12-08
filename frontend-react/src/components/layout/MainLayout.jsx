import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Icon } from '../common/Icon';
import Navbar from '../navbar/Navbar';
import Footer from './Footer';
import AssistantWidget from './AssistantWidget';

/** Restores scroll position to the top whenever the path changes. */
function useScrollToTopOnNavigate() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
}

/** Shell for pages with the primary top navigation + footer (Home, 404). */
export function MainLayout() {
  useScrollToTopOnNavigate();
  const { pathname } = useLocation();
  const isStylist = pathname === '/stylist';
  return (
    <>
      <Navbar />
      <main id="main-content">
        <div key={pathname} className={`route-transition${isStylist ? ' stylist-route-transition' : ''}`}>
          <Outlet />
        </div>
      </main>
      <Footer />
      <AssistantWidget />
    </>
  );
}

/** Inner top bar used by the Wardrobe / Search pages. */
export function PageTopbar({ active, backTo = '/', navClassName = 'profile-topbar-right' }) {
  const links = [
    { to: '/', label: 'Home', key: 'home' },
    { to: '/search', label: 'Search', key: 'search' },
    { to: '/wardrobe', label: 'Wardrobe', key: 'wardrobe' },
    { to: '/stylist', label: 'AI Stylist', key: 'stylist' },
    { to: '/profile', label: 'Profile', key: 'profile' },
  ];

  return (
    <div className="profile-topbar">
      <a href={backTo} className="profile-topbar-brand">
        <Icon className="bi bi-arrow-left" />
        <img src="/assets/closetly-logo.png" alt="Closetly logo" className="profile-topbar-logo" />
        <span>Closetly</span>
      </a>
      <div className={navClassName}>
        <nav className={active === 'search' ? 'search-topnav' : 'wardrobe-topnav'} aria-label="Page navigation">
          {links.map((link) => (
            <a
              key={link.key}
              href={link.to}
              className={active === link.key ? 'active' : undefined}
              aria-current={active === link.key ? 'page' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default MainLayout;
