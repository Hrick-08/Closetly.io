import { useCallback, useState } from 'react';
import { EMAIL_PATTERN } from '../utils/format';

const PASSWORD_RULES = [
  { test: (value) => value.length >= 8, message: 'Password must be at least 8 characters.' },
  { test: (value) => /[A-Z]/.test(value), message: 'Password must contain at least 1 uppercase letter.' },
  { test: (value) => /[a-z]/.test(value), message: 'Password must contain at least 1 lowercase letter.' },
  { test: (value) => /\d/.test(value), message: 'Password must contain at least 1 number.' },
];

export function firstPasswordProblem(password) {
  const failing = PASSWORD_RULES.find((rule) => !rule.test(password));
  return failing ? failing.message : '';
}

/**
 * Lightweight form validation for the auth pages. Client rules mirror the
 * backend express-validator rules so users get instant feedback, while any
 * server `errors[]` array is merged in on submit.
 */
export function useAuthForm(initialValues, validators) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setValue = useCallback((field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: '' } : current));
  }, []);

  const validate = useCallback((currentValues = values) => {
    const nextErrors = {};
    Object.entries(validators).forEach(([field, validator]) => {
      const message = validator(currentValues[field], currentValues);
      if (message) nextErrors[field] = message;
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [values, validators]);

  const applyServerErrors = useCallback((apiError) => {
    const fieldErrors = Array.isArray(apiError?.errors) ? apiError.errors : [];
    const mapped = {};
    fieldErrors.forEach((entry) => {
      if (entry?.field && !mapped[entry.field]) mapped[entry.field] = entry.message;
    });
    if (Object.keys(mapped).length) {
      setErrors((current) => ({ ...current, ...mapped }));
    } else {
      setFormError(apiError?.message || 'Something went wrong. Please try again.');
    }
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setFormError('');
  }, [initialValues]);

  return {
    values,
    errors,
    formError,
    setFormError,
    setValue,
    validate,
    applyServerErrors,
    isSubmitting,
    setIsSubmitting,
    reset,
  };
}

export default useAuthForm;
