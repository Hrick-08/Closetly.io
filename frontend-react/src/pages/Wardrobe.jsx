import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { EmptyState, ErrorState } from '../components/common/PageLoader';
import { CategoryPreviewCard, WardrobeItemCard } from '../components/cards/ItemCards';
import { WardrobeItemModal } from '../components/forms/WardrobeItemModal';
import { useWardrobe } from '../context/WardrobeContext';
import { useToast } from '../context/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { wardrobeService } from '../services/wardrobeService';
import { CATEGORIES } from '../utils/categories';
import { formatDate, pluralize } from '../utils/format';
import { resolveImageSrc } from '../utils/image';

function WardrobeSkeleton() {
  return (
    <div className="wb-skeleton" role="status" aria-label="Loading your wardrobe">
      <div className="wb-skeleton-heading">
        <span className="wb-skeleton-line wb-skeleton-title" />
        <span className="wb-skeleton-line wb-skeleton-count" />
        <span className="wb-skeleton-line wb-skeleton-action" />
      </div>
      <div className="wb-skeleton-feature" aria-hidden="true" />
      <div className="wb-skeleton-heading wb-skeleton-heading-secondary" aria-hidden="true">
        <span className="wb-skeleton-line wb-skeleton-title" />
        <span className="wb-skeleton-line wb-skeleton-count" />
        <span className="wb-skeleton-line wb-skeleton-action" />
      </div>
      <div className="wb-skeleton-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <div className="wb-skeleton-card" key={index}><span /><i /></div>
        ))}
      </div>
    </div>
  );
}

export default function Wardrobe() {
  usePageTitle('My Wardrobe');
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, status, error, reload, addItem, removeItem } = useWardrobe();
  const { notify } = useToast();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(() => {
    const fromUrl = searchParams.get('category');
    return fromUrl && CATEGORIES.includes(fromUrl) ? fromUrl : '';
  });
  const [openCategory, setOpenCategory] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [editing, setEditing] = useState(null);
  const [addCategory, setAddCategory] = useState('');
  const [alerts, setAlerts] = useState([]);
  const alertCounter = useRef(0);

  const pushAlert = useCallback((message, type = 'success') => {
    alertCounter.current += 1;
    const id = alertCounter.current;
    setAlerts((current) => [...current, { id, message, type }]);
    setTimeout(() => setAlerts((current) => current.filter((alert) => alert.id !== id)), 5000);
    if (type === 'success') notify(message);
  }, [notify]);

  // Modal triggers come from the URL (Home "View All" / "Add New Item").
  const addRequested = searchParams.get('add') === 'true';
  const itemRequested = searchParams.get('item');
  const requestedItem = useMemo(
    () => (itemRequested ? items.find((item) => item.id === itemRequested) : null),
    [items, itemRequested]
  );

  const [showAdd, setShowAdd] = useState(addRequested && !itemRequested);

  const clearModalParams = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    if (next.has('add')) next.delete('add');
    if (next.has('item')) next.delete('item');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) => (
      (item.name || '').toLowerCase().includes(term)
      || (item.category || '').toLowerCase().includes(term)
      || (Array.isArray(item.tags) && item.tags.some((tag) => String(tag).toLowerCase().includes(term)))
    ));
  }, [items, query]);

  const groups = useMemo(() => CATEGORIES
    .filter((category) => !activeCategory || category === activeCategory)
    .map((category) => ({
      category,
      all: items.filter((item) => item.category === category),
      visible: filtered.filter((item) => item.category === category),
    })), [items, filtered, activeCategory]);

  const totalVisible = groups.reduce((sum, group) => sum + group.visible.length, 0);
  const hasFilters = Boolean(query.trim() || activeCategory);
  const categoryItems = openCategory
    ? filtered.filter((item) => item.category === openCategory)
    : [];

  const handleSaved = (item, mode) => {
    if (mode === 'created') addItem(item);
    else reload();
    setShowAdd(false);
    setEditing(null);
    clearModalParams();
    pushAlert(mode === 'created' ? 'Item added to wardrobe!' : 'Item updated successfully!');
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    if (!window.confirm('Remove this item from your wardrobe?')) return;
    setDeleting(true);
    setDetailError('');
    try {
      await wardrobeService.deleteItem(selectedItem._id || selectedItem.id);
      removeItem(selectedItem.id);
      setSelectedItem(null);
      pushAlert('Item removed from wardrobe');
    } catch (err) {
      setDetailError(err?.message || 'Failed to delete item. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const openItem = (item) => {
    setDetailError('');
    setSelectedItem(item);
  };

  const closeDetail = () => {
    setSelectedItem(null);
    clearModalParams();
  };

  const openAddModal = (category = '') => {
    setAddCategory(category);
    setShowAdd(true);
  };

  const loading = status === 'loading' || status === 'idle';

  // Deep link from Home (?item=id): open details once the wardrobe is loaded.
  const autoOpenedRef = useRef(false);
  useEffect(() => {
    if (autoOpenedRef.current || !requestedItem) return;
    autoOpenedRef.current = true;
    setSelectedItem(requestedItem);
  }, [requestedItem]);

  return (
    <div className="wardrobe-page">
      <main id="main-content" className="wardrobe-main">
        <div className="wardrobe-container">
          <header className="wardrobe-header">
            <div>
              <p className="eyebrow">YOUR CLOSET</p>
              <h1>My <span>Wardrobe</span></h1>
              <p className="wardrobe-subtitle">Your clothes, organized in one place.</p>
            </div>
            <button type="button" className="btn-primary-custom" onClick={() => openAddModal()}>
              <Icon className="bi bi-plus-lg" /> Add Item
            </button>
          </header>

          <div className="wardrobe-toolbar">
            <div className="wb-search-wrap">
              <Icon className="bi bi-search" />
              <input
                id="wbSearch"
                type="search"
                placeholder="Search your clothes..."
                maxLength={60}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search your wardrobe"
              />
            </div>
            <select
              id="wbFilterCategory"
              value={activeCategory}
              onChange={(event) => {
                const value = event.target.value;
                setActiveCategory(value);
                const next = new URLSearchParams(searchParams);
                if (value) next.set('category', value); else next.delete('category');
                setSearchParams(next, { replace: true });
              }}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>

          <div aria-live="polite">
            {alerts.map((alert) => (
              <Alert key={alert.id} type={alert.type} className="wb-alert" onDismiss={() => setAlerts((current) => current.filter((a) => a.id !== alert.id))}>
                {alert.message}
              </Alert>
            ))}
          </div>

          {loading && <WardrobeSkeleton />}

          {status === 'error' && (
            <ErrorState
              title="We couldn't load your wardrobe"
              message={error?.message || 'Please check your connection and try again.'}
              onRetry={reload}
            />
          )}

          {status === 'ready' && (
            <>
              {!totalVisible && (
                <EmptyState
                  className="search-empty"
                  iconClassName="bi bi-suitcase2"
                  title={hasFilters ? 'No matching clothes' : 'Your wardrobe is empty'}
                  message={hasFilters
                    ? 'Nothing matches your search or filter. Try something else.'
                    : 'Click "+ Add Item" to add your first clothing item.'}
                  action={!hasFilters ? (
                    <button type="button" className="btn-primary-custom route-state-action" onClick={() => openAddModal()}>
                      <Icon className="bi bi-plus-lg" /> Add Item
                    </button>
                  ) : (
                    <button type="button" className="btn-outline-custom route-state-action" onClick={() => { setQuery(''); setActiveCategory(''); }}>
                      Clear filters
                    </button>
                  )}
                />
              )}

              {totalVisible > 0 && groups.map((group) => (
                <section className="wb-category" key={group.category}>
                  <div className="wb-category-head">
                    <h2>{group.category} <span className="wb-count">{group.visible.length}</span></h2>
                    <button type="button" className="wb-add-inline" onClick={() => openAddModal(group.category)}>
                      <Icon className="bi bi-plus-lg" /> Add Item
                    </button>
                  </div>

                  {group.visible.length === 0 ? (
                    query.trim() ? (
                      <div className="wb-empty-category"><p>No items match your search.</p></div>
                    ) : null
                  ) : (
                    <CategoryPreviewCard category={group.category} items={group.visible} onOpen={setOpenCategory} />
                  )}
                </section>
              ))}
            </>
          )}
        </div>
      </main>

      {/* Category items popup */}
      <Modal
        open={Boolean(openCategory)}
        onClose={() => setOpenCategory(null)}
        title={openCategory || undefined}
        iconClassName="bi bi-grid-3x3-gap"
        className="wb-modal wb-modal-wide"
        label="Category items"
      >
        <p className="wb-hint">{pluralize(categoryItems.length, 'item')}</p>
        <div className="row g-3 wb-grid">
          {categoryItems.length === 0 ? (
            <div className="wb-empty-category w-100"><p>No items to show right now.</p></div>
          ) : categoryItems.map((item) => (
            <WardrobeItemCard key={item.id} item={item} onOpen={openItem} />
          ))}
        </div>
      </Modal>

      {/* Item details popup */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={closeDetail}
        title="Item Details"
        iconClassName="bi bi-image"
        className="wb-modal wb-modal-medium"
        label="Item details"
      >
        {selectedItem && (
          <>
            <div className="wb-item-detail">
              <img src={resolveImageSrc(selectedItem.imageBase64)} alt={selectedItem.name || 'Wardrobe item'} />
              <div className="wb-item-detail-body">
                <h4>{selectedItem.name || 'Untitled item'}</h4>
                <p><strong>Category:</strong> <span>{selectedItem.category || '-'}</span></p>
                <p><strong>Added:</strong> <span>{formatDate(selectedItem.createdAt)}</span></p>
                {selectedItem.wearCount > 0 && (
                  <p><strong>Worn:</strong> <span>{pluralize(selectedItem.wearCount, 'time')}</span></p>
                )}
                {selectedItem.brand && <p><strong>Brand:</strong> <span>{selectedItem.brand}</span></p>}
                {selectedItem.color?.primary && (
                  <p><strong>Color:</strong> <span>{selectedItem.color.primary}{selectedItem.color.secondary ? ` / ${selectedItem.color.secondary}` : ''}</span></p>
                )}
              </div>
            </div>
            {detailError && <Alert type="error" className="wb-alert">{detailError}</Alert>}
            <div className="wb-actions">
              <button
                type="button"
                className="btn-outline-custom"
                onClick={() => {
                  setEditing(selectedItem);
                  setSelectedItem(null);
                }}
                disabled={deleting}
              >
                <Icon className="bi bi-pencil" /> Edit
              </button>
              <button
                type="button"
                className="btn-outline-custom wb-remove-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Icon className="bi bi-trash" /> {deleting ? 'Removing…' : 'Delete'}
              </button>
            </div>
          </>
        )}
      </Modal>

      <WardrobeItemModal
        open={showAdd || Boolean(editing)}
        item={editing}
        defaultCategory={addCategory}
        onClose={() => {
          setShowAdd(false);
          setEditing(null);
          clearModalParams();
        }}
        onSaved={handleSaved}
      />

    </div>
  );
}
