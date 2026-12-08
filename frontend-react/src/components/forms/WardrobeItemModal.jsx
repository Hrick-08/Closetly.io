import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '../common/Icon';
import { Modal } from '../ui/Modal';
import { Spinner } from '../common/PageLoader';
import { useImagePicker } from '../../hooks/useImagePicker';
import { aiService } from '../../services/stylistService';
import { wardrobeService } from '../../services/wardrobeService';
import { CATEGORIES, mapCategoryToCategory } from '../../utils/categories';
import { downscaleImage, formatFileSize, resolveImageSrc } from '../../utils/image';

function nameFromFile(file) {
  const base = (file?.name || '').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function validateDetails({ name, category }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Item name is required.';
  else if (name.trim().length > 100) errors.name = 'Name cannot exceed 100 characters.';
  if (!CATEGORIES.includes(category)) errors.category = 'Category is required.';
  return errors;
}

/**
 * Add / edit wardrobe item flow, preserving the original two-step UX:
 *   step 1: choose image  →  AI classify (POST /api/microservice/classify)
 *   step 2: confirm name + category → upload to /api/wardrobe/items/upload
 * Edit mode updates name/category (and replaces the image if a new one was picked).
 */
export function WardrobeItemModal({
  open,
  item = null,
  defaultCategory = '',
  manual = false,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(item);
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState({ name: '', category: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(''); // '' | 'analyzing' | 'saving'
  const [formError, setFormError] = useState('');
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
  const nameRef = useRef(null);
  const categoryRef = useRef(null);
  const nameId = useId();
  const categoryId = useId();

  // Reset controlled form state whenever the modal reopens.
  useEffect(() => {
    if (!open) return;
    reset();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Prevent stale values from carrying between items.
    setFieldErrors({});
    setFormError('');
    setNote('');
    setBusy('');
    if (isEditing) {
      setStep(2);
      setDetails({ name: item.name || '', category: item.category || CATEGORIES[0] });
    } else if (manual) {
      setStep(2);
      setDetails({ name: '', category: defaultCategory || CATEGORIES[0] });
      setNote('Manual mode: upload an image below, or add the item without one.');
    } else {
      setStep(1);
      setDetails({ name: '', category: defaultCategory || CATEGORIES[0] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?._id, manual, defaultCategory]);

  const close = () => {
    if (busy) return; // don't close mid-request (same as original)
    onClose?.();
  };

  const handlePick = async (file) => {
    if (!file) return;
    const accepted = await selectFile(file);
    if (!accepted) return;
    setFormError('');
    if (isEditing) setNote('A new photo will replace the current one when you save.');
  };

  const analyze = async () => {
    if (!file) return;
    setBusy('analyzing');
    setFormError('');
    try {
      const result = await aiService.classifyImage(file);
      const detected = mapCategoryToCategory(result?.category || '');
      const confidence = String(result?.confidence || '').toLowerCase();

      setDetails({
        name: nameFromFile(file),
        category: detected || (item?.category ?? defaultCategory) || '',
      });

      if (!detected) {
        setNote("We couldn't confidently identify this item. Please choose the category manually.");
      } else if (confidence === 'low') {
        setNote(`Detected as "${detected}" with low confidence — please double-check below.`);
      } else {
        setNote(`Looks like ${detected}. Adjust anything that's wrong.`);
      }
      setStep(2);
    } catch (error) {
      const message = error?.message || '';
      if (error?.status === 503 || /network|fetch|timed out/i.test(message)) {
        setFormError("Couldn't analyze your item right now. Please try again, or pick a category manually.");
      } else if (message.includes('GROQ_API_KEY') || message.includes('not configured')) {
        setFormError('The AI classifier is not configured on the server yet.');
      } else {
        setFormError(message || "Couldn't analyze your item right now. Please try again.");
      }
    } finally {
      setBusy('');
    }
  };

  const save = async () => {
    const errors = validateDetails(details);
    setFieldErrors(errors);
    if (errors.name) { nameRef.current?.focus(); return; }
    if (errors.category) { categoryRef.current?.focus(); return; }

    setBusy('saving');
    setFormError('');
    try {
      const payload = { name: details.name.trim(), category: details.category };

      if (isEditing) {
        let updated = await wardrobeService.updateItem(item._id || item.id, payload);
        if (file) {
          const imageFile = await downscaleImage(file);
          updated = await wardrobeService.updateItemImage(item._id || item.id, imageFile);
        }
        onSaved?.(updated, 'updated');
      } else {
        let created;
        if (file) {
          const imageFile = await downscaleImage(file);
          created = await wardrobeService.createItemWithImage(imageFile, payload);
        } else {
          created = await wardrobeService.createItem(payload);
        }
        onSaved?.(created, 'created');
      }
    } catch (error) {
      if (error?.errors?.length) {
        const mapped = {};
        error.errors.forEach((entry) => { if (entry.field) mapped[entry.field.split('.')[0]] = entry.message; });
        setFieldErrors(mapped);
        if (mapped.name || mapped.category) return;
      }
      setFormError(error?.message || 'Failed to save item. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const inputProps = {
    type: 'file',
    accept: '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp',
    hidden: true,
    onChange: (event) => {
      handlePick(event.target.files?.[0]);
      event.target.value = '';
    },
  };

  const showPreview = Boolean(previewUrl) || (isEditing && Boolean(item.imageBase64));

  return (
    <Modal
      open={open}
      onClose={close}
      dismissible={!busy}
      className="wb-modal"
      title={step === 1 ? 'Add Item' : isEditing ? 'Edit Item' : 'Item Details'}
      iconClassName={step === 1 ? 'bi bi-plus-lg' : 'bi bi-tag'}
      initialFocusRef={step === 2 ? nameRef : undefined}
    >
      {step === 1 && (
        <>
          <p className="wb-hint">Upload a photo of a clothing item — our AI will figure out what it is.</p>

          {!previewUrl ? (
            <div
              className={`wb-dropzone${dragover ? ' dragover' : ''}`}
              role="button"
              tabIndex={0}
              onClick={openPicker}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  openPicker();
                }
              }}
              onDragEnter={(event) => { event.preventDefault(); setDragover(true); }}
              onDragOver={(event) => { event.preventDefault(); setDragover(true); }}
              onDragLeave={(event) => { event.preventDefault(); setDragover(false); }}
              onDrop={(event) => {
                event.preventDefault();
                setDragover(false);
                handlePick(event.dataTransfer.files?.[0]);
              }}
            >
              <Icon className="bi bi-cloud-arrow-up" />
              <strong>Drag &amp; drop your image here</strong>
              <span>or click to browse — JPG, PNG, WEBP (max 8 MB)</span>
            </div>
          ) : (
            <div className="wb-preview">
              <img src={previewUrl} alt="Selected clothing item preview" />
              <div className="wb-preview-info">
                <strong>{file?.name}</strong>
                <span>{formatFileSize(file?.size)}</span>
              </div>
            </div>
          )}

          {pickerError && <p className="wb-error" role="alert">{pickerError}</p>}
          {formError && <p className="wb-error" role="alert">{formError}</p>}

          <div className="wb-actions">
            {previewUrl && (
              <>
                <button type="button" className="btn-outline-custom" onClick={openPicker} disabled={Boolean(busy)}>
                  <Icon className="bi bi-arrow-repeat" /> Change Image
                </button>
                <button type="button" className="btn-outline-custom wb-remove-btn" onClick={reset} disabled={Boolean(busy)}>
                  <Icon className="bi bi-trash" /> Remove
                </button>
              </>
            )}
            <button
              type="button"
              className="btn-primary-custom"
              onClick={manual ? () => setStep(2) : analyze}
              disabled={manual ? false : (!file || Boolean(busy))}
            >
              {busy === 'analyzing' ? <Spinner /> : <Icon className="bi bi-stars" />}
              {busy === 'analyzing' ? 'Analyzing…' : manual ? 'Continue' : 'Analyze Item'}
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="wb-step2-row">
            <img
              className="wb-step2-image"
              src={previewUrl || resolveImageSrc(item?.imageBase64)}
              alt="Item thumbnail"
              role={manual ? 'button' : undefined}
              tabIndex={manual ? 0 : undefined}
              style={manual ? { cursor: 'pointer' } : undefined}
              onClick={manual ? openPicker : undefined}
              onKeyDown={manual ? (event) => { if (event.key === 'Enter') openPicker(); } : undefined}
            />
            <div>
              <p className="wb-classify-note" hidden={!note}>{note}</p>
              {pickerError && <p className="wb-error" role="alert">{pickerError}</p>}
              {manual && (
                <button type="button" className="wb-add-small" onClick={openPicker} style={{ marginTop: 8 }}>
                  <Icon className="bi bi-plus-lg" /> {previewUrl ? 'Change image' : 'Upload image'}
                </button>
              )}
            </div>
          </div>

          <label className="wb-label" htmlFor={nameId}>Item Name</label>
          <input
            ref={nameRef}
            className="wb-item-name"
            id={nameId}
            type="text"
            placeholder="e.g. Black Hoodie"
            maxLength={100}
            value={details.name}
            onChange={(event) => {
              setDetails((current) => ({ ...current, name: event.target.value }));
              setFieldErrors((current) => ({ ...current, name: '' }));
            }}
            aria-invalid={fieldErrors.name ? 'true' : undefined}
          />
          {fieldErrors.name && <p className="wb-error" role="alert">{fieldErrors.name}</p>}

          <label className="wb-label" htmlFor={categoryId}>Category</label>
          <select
            ref={categoryRef}
            className="wb-item-category"
            id={categoryId}
            value={details.category}
            onChange={(event) => {
              setDetails((current) => ({ ...current, category: event.target.value }));
              setFieldErrors((current) => ({ ...current, category: '' }));
            }}
            aria-invalid={fieldErrors.category ? 'true' : undefined}
          >
            <option value="">Select Category</option>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          {fieldErrors.category && <p className="wb-error" role="alert">{fieldErrors.category}</p>}
          {formError && <p className="wb-error" role="alert">{formError}</p>}

          <div className="wb-actions">
            {!isEditing && (
              <button type="button" className="btn-outline-custom" onClick={() => setStep(1)} disabled={Boolean(busy)}>
                <Icon className="bi bi-arrow-left" /> Back
              </button>
            )}
            {manual && !file && (
              <button type="button" className="btn-outline-custom" onClick={analyze} disabled={Boolean(busy)}>
                <Icon className="bi bi-stars" /> Analyze image
              </button>
            )}
            <button type="button" className="btn-primary-custom" onClick={save} disabled={Boolean(busy)}>
              {busy === 'saving' ? <Spinner /> : <Icon className="bi bi-check-lg" />}
              {busy === 'saving'
                ? 'Saving…'
                : isEditing
                  ? 'Save Changes'
                  : 'Add to Wardrobe'}
            </button>
          </div>
        </>
      )}

      <input ref={inputRef} {...inputProps} />
      {showPreview && null}
    </Modal>
  );
}

export default WardrobeItemModal;
