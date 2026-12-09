import { request, toQuery } from './api';

/**
 * Wardrobe endpoints — `/api/wardrobe/*` (all require auth).
 *
 * Images are stored by the backend as base64 data URLs (`imageBase64`),
 * so multipart uploads only need the `image` field plus optional text
 * fields; `tags` and `color` are JSON-encoded strings.
 */
export const wardrobeService = {
  async getItems({ category, search, limit = 50, skip = 0, sortBy = 'createdAt', sortOrder = 'desc' } = {}, config = {}) {
    const query = toQuery({ category, search: search || undefined, limit, skip, sortBy, sortOrder });
    const data = await request({ url: `/wardrobe/items${query}`, ...config });
    return {
      items: Array.isArray(data.items) ? data.items : [],
      total: data.total ?? 0,
      limit: data.limit ?? limit,
      skip: data.skip ?? skip,
    };
  },

  async getItem(id, config = {}) {
    const data = await request({ url: `/wardrobe/items/${encodeURIComponent(id)}`, ...config });
    return data.item;
  },

  async getCategories(config = {}) {
    const data = await request({ url: '/wardrobe/categories', ...config });
    return Array.isArray(data?.categories) ? data.categories : [];
  },

  async getStats(config = {}) {
    return request({ url: '/wardrobe/items/stats', ...config });
  },

  async createItem({ name, category, tags, color, brand, season, notes }) {
    const data = await request({
      url: '/wardrobe/items',
      method: 'POST',
      data: { name, category, tags, color, brand, season, notes },
    });
    return data.item;
  },

  /**
   * Upload an item together with its image.
   * The backend's multer limit is 5 MB (MAX_FILE_SIZE), so callers should
   * downscale before uploading (see utils/image.js).
   */
  async createItemWithImage(file, { name, category, tags, color, brand, season, notes } = {}) {
    const formData = new FormData();
    formData.append('image', file, file.name || 'image.jpg');
    formData.append('name', name);
    formData.append('category', category);
    if (tags?.length) formData.append('tags', JSON.stringify(tags));
    if (color && Object.keys(color).length) formData.append('color', JSON.stringify(color));
    if (brand) formData.append('brand', brand);
    if (season) formData.append('season', season);
    if (notes) formData.append('notes', notes);

    const data = await request({ url: '/wardrobe/items/upload', method: 'POST', data: formData });
    return data.item;
  },

  async updateItem(id, updates) {
    const data = await request({
      url: `/wardrobe/items/${encodeURIComponent(id)}`,
      method: 'PUT',
      data: updates,
    });
    return data.item;
  },

  async updateItemImage(id, file) {
    const formData = new FormData();
    formData.append('image', file, file.name || 'image.jpg');
    const data = await request({
      url: `/wardrobe/items/${encodeURIComponent(id)}/upload`,
      method: 'PUT',
      data: formData,
    });
    return data.item;
  },

  async deleteItem(id) {
    return request({ url: `/wardrobe/items/${encodeURIComponent(id)}`, method: 'DELETE' });
  },

  async incrementWearCount(id) {
    const data = await request({
      url: `/wardrobe/items/${encodeURIComponent(id)}/wear`,
      method: 'POST',
    });
    return data.item;
  },
};

export default wardrobeService;
