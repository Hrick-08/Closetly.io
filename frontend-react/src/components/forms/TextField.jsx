import { useId } from 'react';
import { Icon } from '../common/Icon';

/** Text-like input (text/email/tel) inside `.form-group .input-wrap`. */
export function TextField({
  id: providedId,
  name,
  label,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  autoComplete,
  error,
  hint,
  readOnly = false,
  required = true,
  iconClassName = 'bi bi-person',
  maxLength,
  inputMode,
}) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = `${id}-error`;

  return (
    <div className="form-group">
      <label htmlFor={id}>
        {label}
        {hint && <span className="form-hint"> {hint}</span>}
      </label>
      <div className="input-wrap">
        {iconClassName && <Icon className={`${iconClassName} field-icon`} />}
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          readOnly={readOnly}
          required={required}
          maxLength={maxLength}
          inputMode={inputMode}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      <div className={`auth-error-msg${error ? ' visible' : ''}`} id={errorId}>
        {error || ''}
      </div>
    </div>
  );
}

export default TextField;
