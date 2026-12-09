import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { ProductCard } from '../components/cards/ItemCards';
import { useImagePicker } from '../hooks/useImagePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { aiService } from '../services/stylistService';
import { dedupeProductResults } from '../utils/productResults';
import { useAuth } from '../context/AuthContext';

export default function Search() {
  usePageTitle('Search');
  const { isAuthenticated } = useAuth();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragover, setDragover] = useState(false);

  const {
    inputRef,
    file,
    previewUrl,
    error: pickerError,
    selectFile,
    reset,
    openPicker,
  } = useImagePicker({ maxMb: 8 });

  const handleSearch = async (file) => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResults(null);
    try {
      const data = await aiService.searchByImage(file);
      const products = dedupeProductResults(data.results);
      setResults({ ...data, results: products, total: products.length });
    } catch (err) {
      setError(err?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <div className="search-empty" style={{ margin: '100px auto', maxWidth: '600px', textAlign: 'center' }}>
      <Icon className="bi bi-lock" size={48} />
      <h2>Please Sign In</h2>
      <p>Search is available for logged-in users only.</p>
      <Link to="/login" className="btn-primary-custom" style={{ display: 'inline-block', marginTop: '20px', textDecoration: 'none' }}>Log In</Link>
    </div>;
  }

  return (
    <div className="search-standalone">
      <main id="main-content" className="page search-page active-page">
        <div className="search-container">
          <header className="search-header">
            <p className="eyebrow">FIND YOUR LOOK</p>
            <h1>Search <span>by Image</span></h1>
            <p className="search-subtitle">
              Upload a photo of any clothing item — our AI identifies it and finds similar products you can buy.
            </p>
          </header>

          <div className="upload-card">
            <Icon className="bi bi-image" size={48} />
            <p>
              Have an inspiration photo or a screenshot of an outfit?<br />
              Closetly will find matching products online.
            </p>
            <button
              type="button"
              className="btn-primary-custom"
              onClick={openPicker}
              disabled={loading}
            >
              <Icon className="bi bi-cloud-arrow-up" /> Upload your reference
            </button>
          </div>

          {pickerError && <Alert type="error" className="search-alert">{pickerError}</Alert>}
          {error && <Alert type="error" className="search-alert">{error}</Alert>}

          {results && (
            <>
              {results.results.length > 0 ? (
                <>
                  <div className="results-meta">
                    Showing {results.total} product{results.total === 1 ? '' : 's'} for &quot;{results.query}&quot;
                  </div>
                  <div className="row g-3 product-grid">
                    {results.results.map((product, index) => (
                      <ProductCard key={`${product.link || product.title}-${index}`} product={product} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="search-empty">
                  <div className="search-empty-icon"><Icon className="bi bi-search" /></div>
                  <h2>No products found</h2>
                  <p>Try a clearer photo of the item or choose a different image.</p>
                </div>
              )}
            </>
          )}

          {!results && !loading && (
            <div className="search-empty">
              <div className="search-empty-icon"><Icon className="bi bi-handbag" /></div>
              <h2>Start exploring</h2>
              <p>
                Upload an image of a hoodie, saree, sneakers, kurta — anything —
                and we&apos;ll find similar products to shop.
              </p>
            </div>
          )}
        </div>
      </main>

      <Modal
        open={Boolean(file)}
        onClose={reset}
        title="Search by Image"
        iconClassName="bi bi-image"
        className="vs-modal"
        overlayClassName="vs-overlay"
      >
        <p className="vs-hint">
          Upload a photo of a clothing item — Closetly&apos;s AI will identify it
          and find similar products to shop.
        </p>

        {!previewUrl ? (
          <div
            className={`vs-dropzone${dragover ? ' dragover' : ''}`}
            onClick={openPicker}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragover(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragover(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragover(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragover(false);
              selectFile(e.dataTransfer.files?.[0]);
            }}
          >
            <Icon className="bi bi-cloud-arrow-up" />
            <strong>Drag &amp; drop your image here</strong>
            <span>or click to browse — JPG, PNG, WEBP (max 8 MB)</span>
          </div>
        ) : (
          <div className="vs-preview">
            <img src={previewUrl} alt="Selected clothing item preview" />
            <div className="vs-preview-info">
              <strong>{file?.name}</strong>
              <span>{file?.size ? (file.size / 1024).toFixed(0) + ' KB' : ''}</span>
            </div>
          </div>
        )}

        {pickerError && <p className="vs-error" role="alert">{pickerError}</p>}

        <div className="vs-actions">
          {previewUrl && (
            <>
              <button type="button" className="btn-outline-custom" onClick={openPicker}>
                <Icon className="bi bi-arrow-repeat" /> Change Image
              </button>
              <button type="button" className="btn-outline-custom vs-remove-btn" onClick={reset}>
                <Icon className="bi bi-trash" /> Remove
              </button>
            </>
          )}
          <button
            type="button"
            className="btn-primary-custom"
            onClick={() => {
              handleSearch(file);
              reset();
            }}
            disabled={!file || loading}
          >
            {loading ? <span className="spinner-border spinner-border-sm" /> : <Icon className="bi bi-stars" />}
            Search with this Image
          </button>
        </div>
      </Modal>

      {loading && (
        <div className="vs-loading" style={{ display: 'grid' }}>
          <div className="vs-loading-card">
            <div className="vs-loading-spinner" role="status" aria-label="Searching for products" />
            <p>Analyzing your outfit…</p>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        hidden
        onChange={(event) => {
          selectFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </div>
  );
}
