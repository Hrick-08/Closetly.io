import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { profileStore } from '../utils/storage';
import { humanize } from '../utils/format';

export default function Profile() {
  usePageTitle('My Profile');
  const { user, profile } = useAuth();

  const genderMap = {
    female: 'Female',
    male: 'Male',
    'non-binary': 'Non-binary',
    'prefer-not': 'Prefer not to say',
  };

  const joinedAt = profile.createdAt || user?.createdAt;
  const memberSince = joinedAt
    ? new Date(joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="myprofile-page">
      <main className="myprofile-main">
        <aside className="myprofile-header-card" aria-label="Your account">
          <div className="myprofile-header-inner">
            <div className="myprofile-photo">
              {profile.profilePhoto ? (
                <img
                  src={profile.profilePhoto}
                  alt="Profile photo"
                  style={{
                    transform: `translate(${profile.photoOffsetX || 0}px, ${profile.photoOffsetY || 0}px) scale(${Number(profile.photoScale) || 1.45})`,
                  }}
                />
              ) : (
                <Icon className="bi bi-person mp-placeholder" size={40} />
              )}
            </div>
            <div className="myprofile-header-info">
              <p className="myprofile-member-label">
                <Icon className="bi bi-stars" size={14} /> CLOSETLY MEMBER
              </p>
              <h2>{profile.name || '—'}</h2>
              <p className="mp-email">{profile.email || user?.email || '—'}</p>
              <p className="mp-member">Member since {memberSince}</p>
              <Link to="/profile/edit" className="myprofile-edit-btn">
                <Icon className="bi bi-pencil" /> Edit Profile
              </Link>
            </div>
          </div>
        </aside>

        <header className="myprofile-hero">
          <h1>My <span>Profile</span></h1>
          <p>Your preferences help the AI Stylist personalize recommendations for you.</p>
        </header>

        <section className="myprofile-sections" aria-label="Profile information">
          <section className="myprofile-card">
            <div className="myprofile-card-header">
              <div className="myprofile-card-icon"><Icon className="bi bi-person" /></div>
              <h2>Basic Information</h2>
            </div>
            <div className="mp-detail-grid">
              <div className="mp-detail-item">
                <span className="mp-detail-label">Date of Birth</span>
                <span className="mp-detail-value">{profile.dateOfBirth || '—'}</span>
              </div>
              <div className="mp-detail-item">
                <span className="mp-detail-label">Gender</span>
                <span className="mp-detail-value">{genderMap[profile.gender] || profile.gender || '—'}</span>
              </div>
            </div>
          </section>

          <section className="myprofile-card">
            <div className="myprofile-card-header">
              <div className="myprofile-card-icon"><Icon className="bi bi-geo-alt" /></div>
              <h2>Location</h2>
            </div>
            <div className="mp-detail-grid">
              <div className="mp-detail-item">
                <span className="mp-detail-label">Country</span>
                <span className="mp-detail-value">{profile.country || '—'}</span>
              </div>
              <div className="mp-detail-item">
                <span className="mp-detail-label">State</span>
                <span className="mp-detail-value">{profile.state || '—'}</span>
              </div>
              <div className="mp-detail-item">
                <span className="mp-detail-label">City</span>
                <span className="mp-detail-value">{profile.city || '—'}</span>
              </div>
              <div className="mp-detail-item">
                <span className="mp-detail-label">Address</span>
                <span className="mp-detail-value">{profile.address || '—'}</span>
              </div>
            </div>
          </section>

          <section className="myprofile-card">
            <div className="myprofile-card-header">
              <div className="myprofile-card-icon"><Icon className="bi bi-stars" /></div>
              <h2>Style Preferences</h2>
            </div>
            <p className="myprofile-style-help">Your saved styles help your AI Stylist find the right look.</p>
            <div className="mp-chip-list">
              {Array.isArray(profile.preferredStyles) && profile.preferredStyles.length > 0 ? (
                profile.preferredStyles.map((style, i) => (
                  <span key={i} className="mp-chip">{humanize(style)}</span>
                ))
              ) : (
                <span className="mp-detail-value empty">No style preferences saved yet</span>
              )}
            </div>
          </section>
        </section>
      </main>

    </div>
  );
}
