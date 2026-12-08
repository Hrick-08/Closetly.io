import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { wardrobeService } from '../services/wardrobeService';

const WardrobeContext = createContext(null);

const EMPTY_STATS = {
  totalItems: 0,
  categoryStats: [],
  recentItems: [],
  mostWorn: [],
};

function normalizeItem(item) {
  if (!item) return item;
  return { ...item, id: item._id || item.id };
}

/**
 * Single source of truth for the signed-in user's wardrobe.
 * Loaded once after authentication and shared by Home, Wardrobe,
 * Profile and the floating assistant — avoids duplicate API calls when
 * navigating between routes.
 */
export function WardrobeProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const [list, nextStats] = await Promise.all([
        wardrobeService.getItems({ limit: 200 }, { timeout: 20000 }),
        wardrobeService.getStats({ timeout: 20000 }).catch(() => null),
      ]);
      setItems(list.items.map(normalizeItem));
      setStats(nextStats ? { ...EMPTY_STATS, ...nextStats } : EMPTY_STATS);
      setStatus('ready');
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setItems([]);
      setStats(EMPTY_STATS);
      setStatus('idle');
      setError(null);
      return;
    }
    load();
  }, [isAuthenticated, load]);

  const addItem = useCallback((item) => {
    const normalized = normalizeItem(item);
    setItems((current) => [normalized, ...current.filter((existing) => existing.id !== normalized.id)]);
    setStats((current) => ({
      ...current,
      totalItems: current.totalItems + 1,
      recentItems: [normalized, ...current.recentItems.filter((it) => it.id !== normalized.id)].slice(0, 5),
    }));
  }, []);

  const replaceItem = useCallback((item) => {
    const normalized = normalizeItem(item);
    setItems((current) => current.map((existing) => (existing.id === normalized.id ? normalized : existing)));
    setStats((current) => ({
      ...current,
      recentItems: current.recentItems.map((it) => (it.id === normalized.id ? normalized : it)),
      mostWorn: current.mostWorn.map((it) => (it.id === normalized.id ? normalized : it)),
    }));
  }, []);

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
    setStats((current) => ({
      ...current,
      totalItems: Math.max(0, current.totalItems - 1),
      recentItems: current.recentItems.filter((item) => item.id !== id),
      mostWorn: current.mostWorn.filter((item) => item.id !== id),
    }));
  }, []);

  const value = useMemo(() => ({
    items,
    stats,
    status,
    error,
    isLoading: status === 'loading' || status === 'idle',
    reload: load,
    addItem,
    replaceItem,
    removeItem,
    getItem: (id) => items.find((item) => item.id === id),
  }), [items, stats, status, error, load, addItem, replaceItem, removeItem]);

  return <WardrobeContext.Provider value={value}>{children}</WardrobeContext.Provider>;
}

export function useWardrobe() {
  const context = useContext(WardrobeContext);
  if (!context) throw new Error('useWardrobe must be used inside <WardrobeProvider>');
  return context;
}

export default WardrobeContext;
