import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { useWardrobe } from '../context/WardrobeContext';
import { useAbortableRequest } from '../hooks/useAbortableRequest';
import { usePageTitle } from '../hooks/usePageTitle';
import { resolveImageSrc } from '../utils/image';
import { useEffect, useState } from 'react';

const FEATURES = [
  {
    icon: 'bi bi-suitcase2',
    iconClass: 'icon-brown',
    title: 'Catalog Your Closet',
    copy: 'Upload your clothes and get smart AI tagging for categories, colors, patterns, and more.',
    linkTo: '/wardrobe',
    linkLabel: 'Go to Wardrobe',
    linkClass: 'feature-link',
  },
  {
    icon: 'bi bi-bag',
    iconClass: 'icon-purple',
    title: 'Shop the Look',
    copy: "Don't own the piece? Find similar items online that you can buy instantly.",
    linkTo: '/search',
    linkLabel: 'Start Shopping',
    linkClass: 'feature-link purple-link',
  },
  {
    icon: 'bi bi-stars',
    iconClass: 'icon-blue',
    title: 'AI Fashion Stylist',
    copy: 'Chat with your AI stylist for outfit ideas, tips, and personalized recommendations.',
    linkTo: '/stylist',
    linkLabel: 'Chat Now',
    linkClass: 'feature-link blue-link',
  },
];

function RecentCard({ item }) {
  return (
    <Link
      to={`/wardrobe?item=${encodeURIComponent(item.id)}`}
      className="recently-added-card"
      aria-label={`Open ${item.name || 'wardrobe item'} details`}
    >
      <div className="recently-added-image-wrap">
        <img src={resolveImageSrc(item.imageBase64)} alt={item.name ? `${item.name} clothing item` : 'Wardrobe item'} loading="lazy" />
      </div>
      <div className="recently-added-details">
        <h3>{item.name || 'Untitled item'}</h3>
        <p>{item.category || 'Uncategorized'}</p>
      </div>
    </Link>
  );
}

function RecentlyAdded({ isAuthenticated }) {
  const { items, status, reload } = useWardrobe();
  const { run } = useAbortableRequest();

  let content;
  if (!isAuthenticated) {
    content = (
      <>
        <p className="recently-added-status" role="status">
          Sign in to see your recently added items. <Link to="/login">Sign in</Link> to view your wardrobe.
        </p>
        <div className="recently-added-grid"><AddCard disabled /></div>
      </>
    );
  } else if (status === 'error') {
    content = (
      <p className="recently-added-status" role="status">
        We couldn&apos;t load your wardrobe right now.{' '}
        <button type="button" className="recently-added-retry" onClick={() => run(() => reload())}>
          Try again
        </button>
      </p>
    );
  } else if (status === 'loading' || status === 'idle') {
    content = <p className="recently-added-status" role="status">Loading your wardrobe…</p>;
  } else if (!items.length) {
    content = (
      <>
        <p className="recently-added-status" role="status">Your wardrobe is empty. Add your first item to get started.</p>
        <div className="recently-added-grid"><AddCard /></div>
      </>
    );
  } else {
    content = (
      <div className="recently-added-grid">
        {items.slice(0, 4).map((item) => <RecentCard key={item.id} item={item} />)}
        <AddCard />
      </div>
    );
  }

  return (
    <section className="recently-added-section" aria-labelledby="recentlyAddedTitle">
      <div className="recently-added-header">
        <h2 id="recentlyAddedTitle">Recently Added</h2>
        <Link className="recently-added-view-all" to="/wardrobe">
          View All <Icon className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
      {content}
    </section>
  );
}

function AddCard({ disabled = false }) {
  const className = 'recently-added-card recently-added-add-card';
  const inner = (
    <>
      <div className="recently-added-image-wrap recently-added-add-image">
        <Icon className="bi bi-plus-lg" aria-hidden="true" />
      </div>
      <div className="recently-added-details">
        <h3>Add New Item</h3>
        <p>Add a piece to your closet</p>
      </div>
    </>
  );
  if (disabled) {
    return <div className={className} aria-disabled="true" style={{ opacity: 0.55, pointerEvents: 'none' }}>{inner}</div>;
  }
  return (
    <Link to="/wardrobe?add=true" className={className} aria-label="Add a new wardrobe item">
      {inner}
    </Link>
  );
}

export default function Home() {
  usePageTitle(null);
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [authGate, setAuthGate] = useState(() =>
    Boolean(location.state?.authGate) || (!isLoading && !isAuthenticated)
  );
  const [authGateDismissed, setAuthGateDismissed] = useState(false);
  const [authGateFrom, setAuthGateFrom] = useState(() => (
    typeof location.state?.from === 'string' ? location.state.from : '/'
  ));
  const showAuthGate = !isAuthenticated && !authGateDismissed && (authGate || !isLoading);

  useEffect(() => {
    if (location.state?.authGate) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const requestAuth = (from) => {
    setAuthGateFrom(from);
    setAuthGateDismissed(false);
    setAuthGate(true);
  };

  const closeAuthGate = () => {
    setAuthGate(false);
    setAuthGateDismissed(true);
  };

  return (
    <div className="app-shell">
      <div className="page active-page">
        <section className="hero-section">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO CLOSETLY</p>
            <h1>
              Your <span>Closet.</span><br />
              Endless Possibilities.
            </h1>
            <p className="hero-copy">
              Catalog your closet, find your look, build your outfit —
              with an AI stylist that actually knows your wardrobe.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary-custom"
                onClick={() => (isAuthenticated ? navigate('/wardrobe') : requestAuth('/wardrobe'))}
              >
                <Icon className="bi bi-suitcase2" /> Explore Your Wardrobe
              </button>
              <button
                type="button"
                className="btn-outline-custom"
                onClick={() => (isAuthenticated ? navigate('/search') : requestAuth('/search'))}
              >
                <Icon className="bi bi-search" /> Find Your Look
              </button>
            </div>
          </div>

          <div className="hero-image">
            <img src="/assets/closet-hero.png" alt="Clothing rack and wardrobe" />
            <div className="hero-image-overlay" />
          </div>
        </section>

        <section className="features-section container-fluid">
          <div className="section-heading">
            <h2>Everything You Need</h2>
            <div className="heading-line" />
          </div>
          <div className="row g-4 feature-grid">
            {FEATURES.map((feature) => (
              <div className="col-12 col-md-6 col-xl-3" key={feature.title}>
                <article className="feature-card">
                  <div className={`feature-icon ${feature.iconClass}`}>
                    <Icon className={feature.icon} />
                  </div>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.copy}</p>
                    <button
                      type="button"
                      className={feature.linkClass}
                      onClick={() => (isAuthenticated ? navigate(feature.linkTo) : requestAuth(feature.linkTo))}
                    >
                      {feature.linkLabel} <Icon className="bi bi-arrow-right" />
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </section>

        <RecentlyAdded isAuthenticated={isAuthenticated} />
      </div>

      {showAuthGate && (
        <div
          className="auth-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to Closetly"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeAuthGate();
          }}
        >
          <div className="auth-gate-card">
            <img src="/assets/closetly-logo.png" alt="" className="auth-gate-logo" />
            <h2>Welcome to Closetly</h2>
            <p>Log in or create an account to build your digital wardrobe and get AI-powered style recommendations.</p>
            <div className="auth-gate-actions">
              <Link to={`/login?from=${encodeURIComponent(authGateFrom)}`} className="btn-primary-custom"><Icon className="bi bi-box-arrow-in-right" /> Log In</Link>
              <Link to="/signup" className="btn-outline-custom"><Icon className="bi bi-person-plus" /> Sign Up</Link>
            </div>
            <button type="button" className="auth-gate-close" onClick={closeAuthGate} aria-label="Close">
              <Icon className="bi bi-x-lg" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
