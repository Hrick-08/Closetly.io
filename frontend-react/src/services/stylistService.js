import { request, toQuery } from './api';

/**
 * AI endpoints, all through the Node backend (which proxies to FastAPI and
 * holds the Groq/SerpAPI keys). No third-party key ever reaches the client.
 */
export const aiService = {
  /** POST /api/microservice/search  { query, numResults } */
  async searchProducts({ query, numResults = 10 }, config = {}) {
    return request({
      url: '/microservice/search',
      method: 'POST',
      data: { query, numResults },
      ...config,
    });
  },

  /**
   * POST /api/microservice/search/image  (multipart)
   * Returns { query, results: [...], total }.
   */
  async searchByImage(file, numResults = 10, config = {}) {
    const formData = new FormData();
    formData.append('image', file, file.name || 'image.jpg');
    formData.append('numResults', String(numResults));
    return request({
      url: '/microservice/search/image',
      method: 'POST',
      data: formData,
      timeout: 60000,
      ...config,
    });
  },

  /**
   * POST /api/microservice/classify  (multipart)
   * Returns { category, confidence, reasoning }.
   */
  async classifyImage(file, config = {}) {
    const formData = new FormData();
    formData.append('image', file, file.name || 'image.jpg');
    return request({
      url: '/microservice/classify',
      method: 'POST',
      data: formData,
      timeout: 60000,
      ...config,
    });
  },

  /** POST /api/microservice/chat  { message, history } (non-persistent). */
  async chat(message, history = [], config = {}) {
    return request({
      url: '/microservice/chat',
      method: 'POST',
      data: { message, history: history.slice(-20) },
      timeout: 60000,
      ...config,
    });
  },
};

/**
 * Persistent AI Stylist conversations — `/api/stylist/conversations`.
 * The backend upserts messages by `clientMessageId`, so retrying a failed
 * message is safe and never duplicates history.
 */
export const stylistService = {
  async createConversation(config = {}) {
    const data = await request({ url: '/stylist/conversations', method: 'POST', data: {}, ...config });
    return data.conversation;
  },

  async getConversations({ limit = 50, skip = 0 } = {}, config = {}) {
    const query = toQuery({ limit, skip });
    const data = await request({ url: `/stylist/conversations${query}`, ...config });
    return {
      conversations: Array.isArray(data.conversations) ? data.conversations : [],
      total: data.total ?? 0,
    };
  },

  async getConversation(id, config = {}) {
    const data = await request({
      url: `/stylist/conversations/${encodeURIComponent(id)}`,
      ...config,
    });
    return data.conversation;
  },

  async deleteConversation(id) {
    return request({ url: `/stylist/conversations/${encodeURIComponent(id)}`, method: 'DELETE' });
  },

  /**
   * Send a message. Returns { conversation, response }.
   * AI answers can take a while on cold starts, so allow up to 90s.
   */
  async sendMessage(id, message, clientMessageId, config = {}) {
    return request({
      url: `/stylist/conversations/${encodeURIComponent(id)}/messages`,
      method: 'POST',
      data: { message, clientMessageId },
      timeout: 90000,
      ...config,
    });
  },
};

export default aiService;
