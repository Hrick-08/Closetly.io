import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../utils/categories';

const CATEGORY_LABELS = {
  'Dresses/Jumpsuits': 'Dresses & Jumpsuits',
  'Ethnic/Traditional Wear': 'Ethnic Wear',
};

export function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="site-footer">
      <div className="sf-inner">
        <div className="row g-4 g-xl-5">
          <div className="col-12 col-md-6 col-lg-3">
            <div className="sf-brand-row">
              <img src="/assets/closetly-logo.png" alt="Closetly logo" className="sf-brand-logo" />
              <span className="sf-brand-name">Closetly</span>
            </div>
            <p className="sf-desc">Your personal digital wardrobe and fashion discovery platform.</p>
            <p className="sf-tagline">Your style. Your wardrobe. Your way.</p>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <h2 className="sf-title">Explore</h2>
            <nav aria-label="Explore">
              <ul className="sf-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/search">Search</Link></li>
                <li><Link to="/wardrobe">Wardrobe</Link></li>
                <li><Link to="/stylist">AI Stylist</Link></li>
              </ul>
            </nav>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <h2 className="sf-title">Account</h2>
            <nav aria-label="Account">
              <ul className="sf-links">
                <li><Link to={isAuthenticated ? '/profile' : '/login'}>My Profile</Link></li>
                <li><Link to={isAuthenticated ? '/profile/edit' : '/login'}>Settings</Link></li>
                {!isAuthenticated && (
                  <>
                    <li><Link to="/login">Log In</Link></li>
                    <li><Link to="/signup">Sign Up</Link></li>
                  </>
                )}
              </ul>
            </nav>
          </div>

          <div className="col-12 col-md-6 col-lg-3">
            <h2 className="sf-title">Categories</h2>
            <nav aria-label="Browse wardrobe categories">
              <ul className="sf-links sf-links-wrap">
                {CATEGORIES.map((category) => (
                  <li key={category}>
                    <Link to={`/wardrobe?category=${encodeURIComponent(category)}`}>
                      {CATEGORY_LABELS[category] || category}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="sf-bottom">
          <span>&copy; {new Date().getFullYear()} Closetly. All rights reserved.</span>
          <div className="sf-bottom-links">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
