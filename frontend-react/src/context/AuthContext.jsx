import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, subscribeToUnauthorized, tokenStorage } from '../services/api';
import authService from '../services/authService';
import { profileStore } from '../utils/storage';

const AuthContext = createContext(null);

/**
 * Session state for the whole app.
 *
 * - `user`     : public user object from `GET /api/auth/me` (null when signed out)
 * - `profile`  : user + locally stored style preferences (closetlyUser)
 * - `isProfileComplete` : name is set (same rule as the original app)
 * - `authService` calls keep localStorage tokens in sync; 401s from any
 *   request sign the user out and bounce them to /login?expired=1
 */
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(() => profileStore.get());
  const [status, setStatus] = useState(() =>
    tokenStorage.getAccessToken() || tokenStorage.getRefreshToken() ? 'checking' : 'anonymous'
  ); // checking | authenticated | anonymous
  const sessionRequest = useRef(null);

  const applyUser = useCallback((nextUser) => {
    setUser(nextUser || null);
    if (nextUser) setProfile(profileStore.mergeServerUser(nextUser));
    else setProfile(profileStore.get());
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const me = await authService.getMe();
      applyUser(me);
      setStatus('authenticated');
      return me;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        applyUser(null);
        setStatus('anonymous');
        return null;
      }
      // Network / server error: keep local profile so the UI still works.
      setProfile(profileStore.get());
      setStatus('anonymous');
      return null;
    }
  }, [applyUser]);

  // Restore the session once on mount.
  useEffect(() => {
    if (!tokenStorage.getAccessToken() && !tokenStorage.getRefreshToken()) return undefined;

    let active = true;
    sessionRequest.current ||= authService.getMe();
    sessionRequest.current
      .then((me) => {
        if (!active) return;
        applyUser(me);
        setStatus('authenticated');
      })
      .catch(() => {
        if (!active) return;
        setStatus('anonymous');
        setProfile(profileStore.get());
      });

    return () => {
      active = false;
    };
  }, [applyUser]);

  // Any 401 that could not be refreshed ends the session.
  useEffect(() => subscribeToUnauthorized(() => {
    applyUser(null);
    setStatus('anonymous');
    navigate('/login?expired=1', { replace: true });
  }), [applyUser, navigate]);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    applyUser(data.user);
    setStatus('authenticated');
    return data.user;
  }, [applyUser]);

  const signup = useCallback(async (payload) => {
    const data = await authService.signup(payload);
    applyUser(data.user);
    setStatus('authenticated');
    return data.user;
  }, [applyUser]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      profileStore.clear();
      setUser(null);
      setProfile({});
      setStatus('anonymous');
    }
  }, []);

  const updateUser = useCallback((nextUser) => {
    applyUser(nextUser);
  }, [applyUser]);

  const savePreferences = useCallback((preferences) => {
    const merged = profileStore.save(preferences);
    setProfile(merged);
    return merged;
  }, []);

  const deleteAccount = useCallback(async (password) => {
    const result = await authService.deleteAccount(password);
    profileStore.clear();
    setUser(null);
    setProfile({});
    setStatus('anonymous');
    return result;
  }, []);

  const value = useMemo(() => ({
    user,
    profile,
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'checking',
    isProfileComplete: Boolean(profile?.name?.trim()),
    initial: (profile?.name || user?.name || 'U').trim().charAt(0).toUpperCase() || 'U',
    avatarUrl: profile?.avatarUrl || profile?.profilePhoto || '',
    login,
    signup,
    logout,
    updateUser,
    refreshUser: loadProfile,
    savePreferences,
    deleteAccount,
  }), [
    user, profile, status, login, signup, logout, updateUser, loadProfile,
    savePreferences, deleteAccount,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

export default AuthContext;
