import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { ProductCard } from '../components/cards/ItemCards';
import { useImagePicker } from '../hooks/useImagePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { aiService } from '../services/stylistService';
import { resolveImageSrc } from '../utils/image';
import { useAuth } from '../context/AuthContext';

export default function Search() {
  usePageTitle('Search');
  const { isAuthenticated } = useAuth();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [queryText, setQueryText] = useState('');

  const picker = useImagePicker({ maxMb: 8 });

  const handleSearch = async (file) => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      const data = await aiService.searchByImage(file);
      setResults(data);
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
              onClick={picker.openPicker}
              disabled={loading}
            >
              <Icon className="bi bi-cloud-arrow-up" /> Upload your reference
            </button>
          </div>

          {error && <Alert type="error" className="search-alert">{error}</Alert>}

          {results && (
            <>
              <div className="results-meta">
                Showing {results.total} product{results.total === 1 ? '' : 's'} for "{results.query}"
              </div>
              <div className="row g-3 product-grid">
                {results.results.map((product, index) => (
                  <ProductCard key={index} product={product} />
                ))}
              </div>
            </>
          )}

          {!results && !loading && (
            <div className="search-empty">
              <div className="search-empty-icon"><Icon className="bi bi-handbag" /></div>
              <h2>Start exploring</h2>
              <p>
                Upload an image of a hoodie, saree, sneakers, kurta — anything —
                and we'll find similar products to shop.
              </p>
            </div>
          )}
        </div>
      </main>

      <Modal
        open={Boolean(picker.file)}
        onClose={picker.reset}
        title="Search by Image"
        iconClassName="bi bi-image"
        className="vs-modal"
        overlayClassName="vs-overlay"
      >
        <p className="vs-hint">
          Upload a photo of a clothing item — Closetly's AI will identify it
          and find similar products to shop.
        </p>

        {!picker.previewUrl ? (
          <div
            className={`vs-dropzone${picker.dragover ? ' dragover' : ''}`}
            onClick={picker.openPicker}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              picker.selectFile(e.dataTransfer.files?.[0]);
            }}
          >
            <Icon className="bi bi-cloud-arrow-up" />
            <strong>Drag &amp; drop your image here</strong>
            <span>or click to browse — JPG, PNG, WEBP (max 8 MB)</span>
          </div>
        ) : (
          <div className="vs-preview">
            <img src={picker.previewUrl} alt="Selected clothing item preview" />
            <div className="vs-preview-info">
              <strong>{picker.file?.name}</strong>
              <span>{picker.file?.size ? (picker.file.size / 1024).toFixed(0) + ' KB' : ''}</span>
            </div>
          </div>
        )}

        {picker.error && <p className="vs-error" role="alert">{picker.error}</p>}

        <div className="vs-actions">
          {picker.previewUrl && (
            <>
              <button type="button" className="btn-outline-custom" onClick={picker.openPicker}>
                <Icon className="bi bi-arrow-repeat" /> Change Image
              </button>
              <button type="button" className="btn-outline-custom vs-remove-btn" onClick={picker.reset}>
                <Icon className="bi bi-trash" /> Remove
              </button>
            </>
          )}
          <button
            type="button"
            className="btn-primary-custom"
            onClick={() => {
              handleSearch(picker.file);
              picker.reset();
            }}
            disabled={!picker.file || loading}
          >
            {loading ? <span className="spinner-border spinner-border-sm" /> : <Icon className="bi bi-stars" />}
            Search with this Image
          </button>
        </div>
      </Modal>

      {loading && (
        <div className="vs-loading" style={{ display: 'grid' }}>
          <div className="vs-loading-card">
            <div className="spinner-border" role="status" />
            <p>Analyzing your outfit…</p>
          </div>
        </div>
      )}

    </div>
  );
}
