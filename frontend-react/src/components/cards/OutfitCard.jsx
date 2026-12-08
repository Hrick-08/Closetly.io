import { Icon } from '../common/Icon';
import { resolveImageSrc } from '../../utils/image';

/**
 * Outfit suggestion card returned by the stylist API:
 * { name, items: [{ itemId, role, name, category, imageUrl }], reason, stylingTips }
 */
export function OutfitCard({ outfit, actions }) {
  const items = Array.isArray(outfit?.items) ? outfit.items : [];
  const tips = Array.isArray(outfit?.stylingTips) ? outfit.stylingTips : [];

  return (
    <article className="ai-outfit-card">
      <h4>{outfit?.name || outfit?.title || 'Outfit idea'}</h4>

      {items.length > 0 && (
        <div className="ai-outfit-items">
          {items.map((item, index) => (
            <div className="ai-outfit-item" key={item.itemId || `${item.name}-${index}`}>
              <img
                src={resolveImageSrc(item.imageUrl || item.imageBase64)}
                alt={item.name ? `${item.name} clothing item` : 'Wardrobe item'}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = resolveImageSrc('');
                }}
              />
              <h5>{item.name || 'Wardrobe item'}</h5>
              <span>{item.category || 'Clothing'}</span>
            </div>
          ))}
        </div>
      )}

      {outfit?.reason && <p className="ai-outfit-reason">{outfit.reason}</p>}

      {tips.length > 0 && (
        <>
          <strong className="ai-outfit-tips-title">Stylist tip</strong>
          <ul className="ai-outfit-tips">
            {tips.map((tip, index) => <li key={index}>{tip}</li>)}
          </ul>
        </>
      )}

      {actions && <div className="ai-outfit-actions">{actions}</div>}
    </article>
  );
}

export default OutfitCard;
