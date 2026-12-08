/**
 * The eight wardrobe categories enforced by the backend
 * (backend/src/models/WardrobeItem.js → VALID_CATEGORIES).
 */
export const CATEGORIES = [
  'Tops',
  'Bottoms',
  'Outerwear',
  'Dresses/Jumpsuits',
  'Footwear',
  'Accessories',
  'Ethnic/Traditional Wear',
  'Activewear',
];

/**
 * Item-level sub-categories used group items inside each category preview.
 * Mirrors the taxonomy shipped with the original wardrobe page.
 */
export const TAXONOMY = {
  Tops: ['T-Shirts', 'Shirts', 'Blouses', 'Sweaters', 'Hoodies'],
  Bottoms: ['Jeans', 'Trousers', 'Shorts', 'Skirts'],
  Outerwear: ['Jackets', 'Coats', 'Blazers'],
  'Dresses/Jumpsuits': ['Dresses', 'Jumpsuits', 'Other One-Piece Items'],
  Footwear: ['Sneakers', 'Boots', 'Sandals', 'Formal Shoes'],
  Accessories: ['Bags', 'Belts', 'Hats', 'Scarves', 'Jewelry'],
  'Ethnic/Traditional Wear': [
    'Kurtas',
    'Kurta Sets',
    'Sarees',
    'Lehengas',
    'Sherwanis',
    'Salwar Suits',
    'Dupattas',
    'Traditional Footwear',
    'Other Traditional Wear',
  ],
  Activewear: [
    'Gym T-Shirts',
    'Track Pants',
    'Leggings',
    'Sports Shorts',
    'Sports Jackets',
    'Other Athletic Wear',
  ],
};

/** Map a classifier label onto one of the eight backend categories. */
export function mapCategoryToCategory(value) {
  if (!value || typeof value !== 'string') return '';
  const v = value.trim().toLowerCase();
  for (const category of CATEGORIES) {
    const c = category.toLowerCase();
    if (v === c || c.includes(v) || v.includes(c)) return category;
  }
  return '';
}

export default CATEGORIES;
