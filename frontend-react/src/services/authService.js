import { request, tokenStorage } from './api';

/**
 * Authentication endpoints — `/api/auth/*`.
 *
 * The backend returns both httpOnly cookies and `accessToken`/`refreshToken`
 * in the body. We keep the body tokens in localStorage (same keys as the
 * previous frontend) and send them as `Authorization: Bearer` headers.
 */
export const authService = {
  async signup({ name, email, password, phone }) {
    const data = await request({
      url: '/auth/signup',
      method: 'POST',
      data: { name, email, password, phone: phone || undefined },
    });
    tokenStorage.setTokens(data.accessToken, data.refreshToken);
    return data;
  },

  async login({ email, password }) {
    const data = await request({
      url: '/auth/login',
      method: 'POST',
      data: { email, password },
    });
    tokenStorage.setTokens(data.accessToken, data.refreshToken);
    return data;
  },

  async logout() {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      await request({
        url: '/auth/logout',
        method: 'POST',
        data: { refreshToken },
      });
    } finally {
      tokenStorage.clear();
    }
  },

  async getMe() {
    const data = await request({ url: '/auth/me' });
    return data.user;
  },

  async updateProfile({ name, phone, avatarUrl }) {
    const payload = {};
    if (name !== undefined) payload.name = name;
    if (phone !== undefined) payload.phone = phone;
    if (avatarUrl !== undefined) payload.avatarUrl = avatarUrl;
    const data = await request({ url: '/auth/me', method: 'PUT', data: payload });
    return data.user;
  },

  async changePassword({ currentPassword, newPassword }) {
    return request({
      url: '/auth/change-password',
      method: 'PUT',
      data: { currentPassword, newPassword },
    });
  },

  async deleteAccount(password) {
    const data = await request({ url: '/auth/me', method: 'DELETE', data: { password } });
    tokenStorage.clear();
    return data;
  },
};

export default authService;
