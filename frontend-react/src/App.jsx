import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { WardrobeProvider } from './context/WardrobeContext';
import { GuestOnlyRoute, ProtectedRoute } from './routes/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { ToastViewport } from './components/ui/ToastViewport';
import { PageLoader } from './components/common/PageLoader';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Wardrobe = lazy(() => import('./pages/Wardrobe'));
const Search = lazy(() => import('./pages/Search'));
const Stylist = lazy(() => import('./pages/Stylist'));
const Profile = lazy(() => import('./pages/Profile'));
const ProfileEdit = lazy(() => import('./pages/ProfileEdit'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Toasts() {
  const { toasts, dismiss } = useToast();
  return <ToastViewport toasts={toasts} onDismiss={dismiss} />;
}

/* Legacy URL compatibility: the old multi-page site linked to pages/*.html. */
function LegacyRedirect({ to }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <WardrobeProvider>
        <ToastProvider>
          <a className="skip-to-content" href="#main-content">Skip to content</a>
          <Suspense fallback={<PageLoader label="Loading Closetly…" />}>
            <Routes>
              <Route element={<GuestOnlyRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Route>

              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/wardrobe" element={<Wardrobe />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/stylist" element={<Stylist />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/profile/edit" element={<ProfileEdit />} />
                </Route>

                <Route path="/pages/login.html" element={<LegacyRedirect to="/login" />} />
                <Route path="/pages/signup.html" element={<LegacyRedirect to="/signup" />} />
                <Route path="/pages/myprofile.html" element={<LegacyRedirect to="/profile" />} />
                <Route path="/pages/profile.html" element={<LegacyRedirect to="/profile/edit" />} />
                <Route path="/pages/wardrobe.html" element={<LegacyRedirect to="/wardrobe" />} />
                <Route path="/pages/search.html" element={<LegacyRedirect to="/search" />} />
                <Route path="/pages/stylist.html" element={<LegacyRedirect to="/stylist" />} />
                <Route path="/index.html" element={<LegacyRedirect to="/" />} />

                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
          <Toasts />
        </ToastProvider>
      </WardrobeProvider>
    </AuthProvider>
  );
}
