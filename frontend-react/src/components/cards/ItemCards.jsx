import { Icon } from '../common/Icon';
import { resolveImageSrc } from '../../utils/image';
import { pluralize } from '../../utils/format';

/** Collage preview for one category group. */
export function CategoryPreviewCard({ category, items, onOpen }) {
  const images = items.slice(0, 4);

  return (
    <button
      type="button"
      className="wb-category-preview"
      aria-label={`Open ${category} items`}
      onClick={() => onOpen(category)}
    >
      <div className="wb-preview-collage">
        {images.map((item) => (
          <img
            key={item.id}
            src={resolveImageSrc(item.imageBase64)}
            alt={item.name || 'Wardrobe item'}
            loading="lazy"
          />
        ))}
        {Array.from({ length: Math.max(0, 4 - images.length) }).map((_, index) => (
          <div className="wb-preview-placeholder" key={`placeholder-${index}`} aria-hidden="true" />
        ))}
      </div>
      <div className="wb-category-preview-footer">
        <span>{pluralize(items.length, 'item')} · Click to view</span>
        <Icon className="bi bi-arrow-up-right" />
      </div>
    </button>
  );
}

/** Single item tile in grids and the category modal. */
export function WardrobeItemCard({ item, onOpen, className = 'col-6 col-md-4 col-lg-3 wb-item-col' }) {
  return (
    <div className={className}>
      <button
        type="button"
        className="wb-card"
        aria-label={`View ${item.name || 'item'} details`}
        onClick={() => onOpen(item)}
      >
        <div className="wb-card-image">
          <img src={resolveImageSrc(item.imageBase64)} alt={item.name || 'Wardrobe item'} loading="lazy" />
        </div>
        <div className="wb-card-body">
          <h3 title={item.name}>{item.name || 'Untitled item'}</h3>
          <span className="wb-card-cat">{item.category}</span>
          <span className="wb-edit-btn">
            <Icon className="bi bi-eye" /> View Details
          </span>
        </div>
      </button>
    </div>
  );
}

/** Product result tile for Shop the Look. */
export function ProductCard({ product }) {
  return (
    <div className="col-6 col-md-4 col-lg-3">
      <article className="product-card">
        <div className="product-image">
          <img
            src={resolveImageSrc(product.thumbnail)}
            alt={product.title || 'Product'}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = resolveImageSrc('');
            }}
          />
        </div>
        <div className="product-body">
          {product.source && <span className="product-source">{product.source}</span>}
          <h3 className="product-title">{product.title || 'Untitled product'}</h3>
          {product.price && (
            <div className="product-price-row">
              <span className="product-price">₹{product.price}</span>
              {product.old_price && <span className="product-old-price">₹{product.old_price}</span>}
            </div>
          )}
          {product.rating != null && (
            <span className="product-rating">
              ★ {product.rating}{product.reviews ? ` (${product.reviews})` : ''}
            </span>
          )}
          {product.link && (
            <a
              className="btn-primary-custom product-cta"
              href={product.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon className="bi bi-box-arrow-up-right" /> View Product
            </a>
          )}
        </div>
      </article>
    </div>
  );
}

export default WardrobeItemCard;
