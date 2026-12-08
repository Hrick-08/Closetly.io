import { tokenStorage, isTokenExpired } from '../services/api';

/**
 * Profile/preferences store — identical keys and shapes to the previous
 * frontend so data saved before the migration is preserved:
 *   - `closetlyUser`            : profile preferences (localStorage)
 *   - `closetlyStylistActiveConversationId` : last open stylist chat
 *   - `closetlyChatHistory`     : legacy floating-assistant transcript
 *
 * NOTE: the backend `User` schema only stores name, email, phone and
 * avatarUrl. The richer styling preferences (DOB, location, sizes, styles…)
 * have no server-side field and remain local to the browser, exactly as in
 * the original app. See MIGRATION.md → "Known limitations".
 */
const USER_KEY = 'closetlyUser';
export const ACTIVE_CONVERSATION_KEY = 'closetlyStylistActiveConversationId';
export const FLOATING_CHAT_KEY = 'closetlyChatHistory';

function readJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked — preferences stay in memory for the session */
  }
}

export const profileStore = {
  get() {
    const profile = readJson(USER_KEY);
    return profile && typeof profile === 'object' ? profile : {};
  },

  save(profile) {
    const merged = { ...this.get(), ...profile };
    writeJson(USER_KEY, merged);
    return merged;
  },

  clear() {
    localStorage.removeItem(USER_KEY);
  },

  /** Merge server user (name/email/phone/avatarUrl) without losing local prefs. */
  mergeServerUser(user) {
    if (!user) return this.get();
    const current = this.get();
    const merged = {
      ...current,
      name: user.name || current.name || '',
      email: user.email || current.email || '',
      phone: user.phone || '',
      avatarUrl: user.avatarUrl || '',
      createdAt: user.createdAt || current.createdAt,
    };
    if (user.avatarUrl && !current.profilePhoto) merged.profilePhoto = user.avatarUrl;
    writeJson(USER_KEY, merged);
    return merged;
  },
};

/** Auth is valid if an unexpired access token exists. */
export function hasStoredSession() {
  const token = tokenStorage.getAccessToken();
  if (!token) return false;
  if (isTokenExpired(token)) {
    // An expired access token is fine if a refresh token can renew it.
    return Boolean(tokenStorage.getRefreshToken());
  }
  return true;
}

export default profileStore;
