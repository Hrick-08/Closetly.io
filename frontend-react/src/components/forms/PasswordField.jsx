import { useId, useState } from 'react';
import { Icon } from '../common/Icon';

/**
 * Password input with show/hide toggle — matches `.form-group .input-wrap`
 * markup from auth.css (password-toggle button + Lucide eye icons).
 */
export function PasswordField({
  label,
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  name,
  required = true,
  onBlur,
}) {
  const [visible, setVisible] = useState(false);
  const errorId = useId();
  const inputId = useId();

  return (
    <div className="form-group">
      <label htmlFor={inputId}>{label}</label>
      <div className="input-wrap">
        <Icon className="bi bi-lock field-icon" />
        <input
          id={inputId}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          <Icon className={visible ? 'bi bi-eye-slash' : 'bi bi-eye'} aria-hidden="true" />
        </button>
      </div>
      <div className={`auth-error-msg${error ? ' visible' : ''}`} id={errorId}>
        {error || ''}
      </div>
    </div>
  );
}

export default PasswordField;
