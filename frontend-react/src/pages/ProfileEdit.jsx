import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { humanize } from '../utils/format';
import { LOCATIONS } from '../utils/locations';

const PHOTO_OFFSET_LIMIT = 80;
const DEFAULT_PHOTO_SCALE = 1.45;

export default function ProfileEdit() {
  usePageTitle('Edit Profile');
  const { profile, savePreferences } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [busy, setBusy] = useState(false);

  // Form state mirroring the original setup
  const [form, setForm] = useState({
    name: profile.name || '',
    email: profile.email || '',
    dateOfBirth: profile.dateOfBirth || '',
    gender: profile.gender || '',
    country: profile.country || '',
    state: profile.state || '',
    city: profileLlocalCity(profile),
    address: profile.address || '',
    height: profile.height || '',
    weight: profile.weight || '',
    clothingSize: profile.clothingSize || '',
    shoeSize: profile.shoeSize || '',
    fitPreference: profile.fitPreference || '',
    preferredStyles: profile.preferredStyles || [],
    favoriteColors: profile.favoriteColors || [],
    preferredCategories: profile.preferredCategories || [],
    preferredOccasions: profile.preferredOccasions || [],
    profilePhoto: profile.profilePhoto || '',
    photoOffsetX: profile.photoOffsetX || 0,
    photoOffsetY: profile.photoOffsetY || 0,
    photoScale: Number(profile.photoScale) || DEFAULT_PHOTO_SCALE,
  });

  function profileLlocalCity(p) {
    // Logic from original: if city is not in the list, it's stored as is.
    return p.city || '';
  }

  const [photoPreview, setPhotoPreview] = useState(profile.profilePhoto || '');
  const [repositionOpen, setRepositionOpen] = useState(false);
  const [draftPhotoOffset, setDraftPhotoOffset] = useState(() => ({
    x: Number(profile.photoOffsetX) || 0,
    y: Number(profile.photoOffsetY) || 0,
  }));
  const [draftPhotoScale, setDraftPhotoScale] = useState(
    Number(profile.photoScale) || DEFAULT_PHOTO_SCALE
  );
  const photoInputRef = useRef(null);
  const photoDragRef = useRef(null);

  const updateField = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const toggleChip = (grid, value) => {
    setForm(f => {
      const current = f[grid] || [];
      const next = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...f, [grid]: next };
    });
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const photo = loadEvent.target.result;
      setPhotoPreview(photo);
      updateField('profilePhoto', photo);
      updateField('photoOffsetX', 0);
      updateField('photoOffsetY', 0);
      updateField('photoScale', DEFAULT_PHOTO_SCALE);
      setDraftPhotoOffset({ x: 0, y: 0 });
      setDraftPhotoScale(DEFAULT_PHOTO_SCALE);
      setRepositionOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const openPhotoReposition = () => {
    setDraftPhotoOffset({
      x: Number(form.photoOffsetX) || 0,
      y: Number(form.photoOffsetY) || 0,
    });
    setDraftPhotoScale(Number(form.photoScale) || DEFAULT_PHOTO_SCALE);
    setRepositionOpen(true);
  };

  const closePhotoReposition = useCallback(() => {
    photoDragRef.current = null;
    setRepositionOpen(false);
  }, []);

  const handlePhotoPointerDown = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    photoDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: draftPhotoOffset.x,
      offsetY: draftPhotoOffset.y,
    };
  };

  const handlePhotoPointerMove = (event) => {
    const drag = photoDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setDraftPhotoOffset({
      x: Math.max(-PHOTO_OFFSET_LIMIT, Math.min(PHOTO_OFFSET_LIMIT, drag.offsetX + event.clientX - drag.startX)),
      y: Math.max(-PHOTO_OFFSET_LIMIT, Math.min(PHOTO_OFFSET_LIMIT, drag.offsetY + event.clientY - drag.startY)),
    });
  };

  const savePhotoPosition = () => {
    updateField('photoOffsetX', draftPhotoOffset.x);
    updateField('photoOffsetY', draftPhotoOffset.y);
    updateField('photoScale', draftPhotoScale);
    closePhotoReposition();
  };

  const removePhoto = () => {
    setPhotoPreview('');
    updateField('profilePhoto', '');
    updateField('photoOffsetX', 0);
    updateField('photoOffsetY', 0);
    updateField('photoScale', DEFAULT_PHOTO_SCALE);
    setDraftPhotoOffset({ x: 0, y: 0 });
    setDraftPhotoScale(DEFAULT_PHOTO_SCALE);
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setCurrentStep(0);
      return;
    }
    setBusy(true);
    try {
      await savePreferences(form);
      navigate('/profile', { replace: true });
    } finally {
      setBusy(false);
    }
  };

  const goToStep = (idx) => {
    setCurrentStep(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="profile-page">
      <div className="profile-hero">
        <h1>Tell Us About <span>Your Style</span></h1>
        <p>Help your AI stylist understand you better and personalize your wardrobe experience.</p>
      </div>

      <div className="profile-progress">
        <div className="progress-steps">
          {[
            { label: 'Basic Info' },
            { label: 'Location' },
            { label: 'Body & Fit' },
            { label: 'Style' },
            { label: 'Done' },
          ].map((step, i) => (
            <div
              key={i}
              className={`progress-step ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'done' : ''}`}
              data-step={i}
            >
              <div className="step-circle">{i + 1}</div>
              <div className="step-label">{step.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="profile-sections">
        {/* Step 0: Basic Info */}
        {currentStep === 0 && (
          <section className="profile-section active">
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-icon icon-brown-sm"><Icon className="bi bi-person" /></div>
                <div>
                  <h2>Basic Information</h2>
                  <p>Tell us who you are.</p>
                </div>
              </div>

              <div className="profile-field full-width" style={{ marginBottom: '24px' }}>
                <label>Profile Photo</label>
                <div className="photo-upload">
                  <div className={`photo-preview${photoPreview ? ' has-photo' : ''}`}>
                    {!photoPreview && <Icon className="bi bi-person photo-placeholder" size={40} />}
                    {photoPreview && (
                      <img
                        src={photoPreview}
                        alt="Profile photo preview"
                        style={{
                          transform: `translate(${form.photoOffsetX}px, ${form.photoOffsetY}px) scale(${form.photoScale})`,
                        }}
                      />
                    )}
                  </div>
                  <div className="photo-actions">
                    <button type="button" className="photo-upload-btn" onClick={() => photoInputRef.current?.click()}>
                      <Icon className="bi bi-camera" /> Upload Photo
                    </button>
                    {photoPreview && (
                      <>
                        <button type="button" className="photo-reposition-btn" onClick={openPhotoReposition}>
                          <Icon className="bi bi-arrows-move" /> Reposition
                        </button>
                        <button type="button" className="photo-remove-btn" onClick={removePhoto}>
                          <Icon className="bi bi-trash" /> Remove
                        </button>
                      </>
                    )}
                  </div>
                  <input ref={photoInputRef} id="pPhotoInput" type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
                </div>
              </div>

              <div className="profile-row">
                <div className="profile-field">
                  <label>Full Name</label>
                  <input type="text" value={form.name} onChange={e => updateField('name', e.target.value)} />
                </div>
                <div className="profile-field">
                  <label>Email</label>
                  <input type="email" value={form.email} readOnly style={{ background: '#f0ece5', cursor: 'not-allowed' }} />
                </div>
              </div>

              <div className="profile-row" style={{ marginTop: '18px' }}>
                <div className="profile-field">
                  <label>Date of Birth</label>
                  <input type="date" value={form.dateOfBirth} onChange={e => updateField('dateOfBirth', e.target.value)} />
                </div>
                <div className="profile-field">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => updateField('gender', e.target.value)}>
                    <option value="">Select</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="non-binary">Non-binary</option>
                    <option value="prefer-not">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="profile-actions">
              <div />
              <button className="btn-next" onClick={() => goToStep(1)}>Next <Icon className="bi bi-arrow-right" /></button>
            </div>
          </section>
        )}

        {/* Step 1: Location */}
        {currentStep === 1 && (
          <section className="profile-section active">
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-icon icon-green-sm"><Icon className="bi bi-geo-alt" /></div>
                <div>
                  <h2>Location</h2>
                  <p>Help us tailor recommendations to your region.</p>
                </div>
              </div>

              <div className="profile-row">
                <div className="profile-field">
                  <label>Country</label>
                  <select value={form.country} onChange={e => {
                    const c = e.target.value;
                    updateField('country', c);
                    updateField('state', '');
                    updateField('city', '');
                  }}>
                    <option value="">Select Country</option>
                    {Object.keys(LOCATIONS).sort().map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="profile-field">
                  <label>State / Province</label>
                  <select
                    disabled={!form.country}
                    value={form.state}
                    onChange={e => {
                      const s = e.target.value;
                      updateField('state', s);
                      updateField('city', '');
                    }}
                  >
                    <option value="">Select State</option>
                    {form.country && Object.keys(LOCATIONS[form.country] || {}).sort().map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="profile-row" style={{ marginTop: '18px' }}>
                <div className="profile-field">
                  <label>City</label>
                  {form.state ? (
                    <>
                      <select value={form.city} onChange={e => updateField('city', e.target.value)}>
                        <option value="">Select City</option>
                        {(LOCATIONS[form.country]?.[form.state] || []).sort().map(c => <option key={c} value={c}>{c}</option>)}
                        <option value="__OTHER__">Other (type below)</option>
                      </select>
                      {form.city === '__OTHER__' && (
                        <input type="text" value={form.cityCustom || ''} onChange={e => updateField('cityCustom', e.target.value)} placeholder="Type your city" />
                      )}
                    </>
                  ) : (
                    <select disabled value=""><option value="">Select City</option></select>
                  )}
                </div>
                <div className="profile-field">
                  <label>Address <span className="optional">(optional)</span></label>
                  <input type="text" value={form.address} onChange={e => updateField('address', e.target.value)} />
                </div>
              </div>
            </div>

            <div className="profile-actions">
              <button className="btn-back" onClick={() => goToStep(0)}><Icon className="bi bi-arrow-left" /> Back</button>
              <button className="btn-next" onClick={() => goToStep(2)}>Next <Icon className="bi bi-arrow-right" /></button>
            </div>
          </section>
        )}

        {/* Step 2: Body & Fit */}
        {currentStep === 2 && (
          <section className="profile-section active">
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-icon icon-purple-sm"><Icon className="bi bi-rulers" /></div>
                <div>
                  <h2>Body & Fit Preferences</h2>
                  <p>These help the AI stylist recommend the right fits.</p>
                </div>
              </div>

              <div className="profile-row">
                <div className="profile-field">
                  <label>Height</label>
                  <input type="text" value={form.height} onChange={e => updateField('height', e.target.value)} placeholder={'e.g. 5\'8" or 173 cm'} />
                </div>
                <div className="profile-field">
                  <label>Weight <span className="optional">(optional)</span></label>
                  <input type="text" value={form.weight} onChange={e => updateField('weight', e.target.value)} placeholder="e.g. 70 kg" />
                </div>
              </div>

              <div className="profile-row" style={{ marginTop: '18px' }}>
                <div className="profile-field">
                  <label>Preferred Clothing Size</label>
                  <select value={form.clothingSize} onChange={e => updateField('clothingSize', e.target.value)}>
                    <option value="">Select</option>
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="profile-field">
                  <label>Shoe Size</label>
                  <input type="text" value={form.shoeSize} onChange={e => updateField('shoeSize', e.target.value)} placeholder="e.g. US 9 / EU 42" />
                </div>
              </div>

              <div className="profile-field full-width" style={{ marginTop: '18px' }}>
                <label>Fit Preference</label>
                <div className="chip-grid">
                  {['slim', 'regular', 'relaxed', 'oversized'].map(fit => (
                    <button
                      key={fit}
                      className={`chip ${form.fitPreference === fit ? 'selected' : ''}`}
                      onClick={() => updateField('fitPreference', fit)}
                    >
                      {fit.charAt(0).toUpperCase() + fit.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="profile-actions">
              <button className="btn-back" onClick={() => goToStep(1)}><Icon className="bi bi-arrow-left" /> Back</button>
              <button className="btn-next" onClick={() => goToStep(3)}>Next <Icon className="bi bi-arrow-right" /></button>
            </div>
          </section>
        )}

        {/* Step 3: Style Preferences */}
        {currentStep === 3 && (
          <section className="profile-section active">
            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-icon icon-blue-sm"><Icon className="bi bi-stars" /></div>
                <div>
                  <h2>Style Preferences</h2>
                  <p>Pick the styles that match your vibe.</p>
                </div>
              </div>

              <div className="profile-field full-width" style={{ marginBottom: '28px' }}>
                <label>Preferred Styles</label>
                <div className="chip-grid">
                  {['casual', 'formal', 'streetwear', 'minimal', 'vintage', 'sporty', 'ethnic', 'smart-casual', 'y2k', 'luxury', 'bohemian'].map(s => (
                    <button
                      key={s}
                      className={`chip ${form.preferredStyles.includes(s) ? 'selected' : ''}`}
                      onClick={() => toggleChip('preferredStyles', s)}
                    >
                      <Icon className="bi bi-check-lg" />{humanize(s)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-icon icon-rose-sm"><Icon className="bi bi-palette" /></div>
                <div>
                  <h2>Favorite Colors</h2>
                  <p>Choose the colors you love wearing.</p>
                </div>
              </div>

              <div className="profile-field full-width">
                <label>Colors</label>
                <div className="color-grid">
                  {[
                    { name: 'Black', hex: '#1a1a1a' },
                    { name: 'White', hex: '#f5f5f5', border: true },
                    { name: 'Beige', hex: '#d6c8a8' },
                    { name: 'Brown', hex: '#8b5e3c' },
                    { name: 'Blue', hex: '#4a7fb5' },
                    { name: 'Green', hex: '#5a8a5a' },
                    { name: 'Red', hex: '#c0392b' },
                    { name: 'Pink', hex: '#e091a3' },
                    { name: 'Purple', hex: '#7d5ba6' },
                    { name: 'Grey', hex: '#8c8c8c' },
                    { name: 'Yellow', hex: '#d4b94e' },
                  ].map(c => (
                    <div
                      key={c.name}
                      className={`color-chip ${form.favoriteColors.includes(c.name.toLowerCase()) ? 'selected' : ''}`}
                      onClick={() => toggleChip('favoriteColors', c.name.toLowerCase())}
                    >
                      <div className="color-circle" style={{ background: c.hex, border: c.border ? '1px solid #ddd' : 'none' }} />
                      <span className="color-chip-label">{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="profile-card">
              <div className="profile-card-header">
                <div className="profile-card-icon icon-brown-sm"><Icon className="bi bi-handbag" /></div>
                <div>
                  <h2>Clothing Preferences</h2>
                  <p>What do you usually reach for?</p>
                </div>
              </div>

              <div className="profile-field full-width" style={{ marginBottom: '28px' }}>
                <label>Preferred Categories</label>
                <div className="chip-grid">
                  {['shirts', 't-shirts', 'jeans', 'trousers', 'dresses', 'skirts', 'jackets', 'hoodies', 'ethnic-wear', 'shoes', 'accessories'].map(c => (
                    <button
                      key={c}
                      className={`chip ${form.preferredCategories.includes(c) ? 'selected' : ''}`}
                      onClick={() => toggleChip('preferredCategories', c)}
                    >
                      <Icon className="bi bi-check-lg" />{humanize(c)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="profile-field full-width">
                <label>Preferred Occasions</label>
                <div className="chip-grid">
                  {['daily', 'college', 'office', 'party', 'wedding', 'date', 'travel', 'sports', 'formal-events'].map(o => (
                    <button
                      key={o}
                      className={`chip ${form.preferredOccasions.includes(o) ? 'selected' : ''}`}
                      onClick={() => toggleChip('preferredOccasions', o)}
                    >
                      <Icon className="bi bi-check-lg" />{humanize(o)}
                    </button>
                    ))}
                  </div>
                </div>
              </div>

            <div className="profile-actions">
              <button className="btn-back" onClick={() => goToStep(2)}><Icon className="bi bi-arrow-left" /> Back</button>
              <button className="btn-save" onClick={handleSave} disabled={Boolean(busy)}>
                <Icon className="bi bi-check-lg" /> {busy ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
          </section>
        )}
      </div>

      <Modal
        open={repositionOpen}
        onClose={closePhotoReposition}
        title="Reposition Photo"
        iconClassName="bi bi-arrows-move"
        className="photo-reposition-modal"
        overlayClassName="photo-reposition-overlay"
        headerClassName="photo-reposition-header"
        closeClassName="photo-reposition-close"
      >
        <p className="photo-reposition-description">
          Drag the photo to adjust the crop, or use the zoom control.
        </p>
        <div
          className="photo-reposition-preview"
          role="group"
          aria-label="Drag to reposition your profile photo"
          onPointerDown={handlePhotoPointerDown}
          onPointerMove={handlePhotoPointerMove}
          onPointerUp={() => { photoDragRef.current = null; }}
          onPointerCancel={() => { photoDragRef.current = null; }}
        >
          <img
            src={photoPreview}
            alt=""
            draggable="false"
            style={{
              transform: `translate(calc(-50% + ${draftPhotoOffset.x}px), calc(-50% + ${draftPhotoOffset.y}px)) scale(${draftPhotoScale})`,
            }}
          />
        </div>
        <label className="photo-zoom-control">
          <span>Zoom</span>
          <output>{Math.round(draftPhotoScale * 100)}%</output>
          <input
            type="range"
            min="1"
            max="2.2"
            step="0.05"
            value={draftPhotoScale}
            aria-label="Zoom profile photo"
            onChange={(event) => setDraftPhotoScale(Number(event.target.value))}
          />
        </label>
        <div className="photo-reposition-actions">
          <button type="button" className="photo-reposition-cancel" onClick={closePhotoReposition}>Cancel</button>
          <button type="button" className="photo-reposition-save" onClick={savePhotoPosition}>
            <Icon className="bi bi-check-lg" /> Save Position
          </button>
        </div>
      </Modal>
    </div>
  );
}
