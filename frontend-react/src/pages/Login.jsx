import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthLayout } from '../components/forms/AuthLayout';
import { PasswordField } from '../components/forms/PasswordField';
import { TextField } from '../components/forms/TextField';
import { useAuth } from '../context/AuthContext';
import { useAuthForm } from '../hooks/useAuthForm';
import { usePageTitle } from '../hooks/usePageTitle';
import { EMAIL_PATTERN } from '../utils/format';

const INITIAL = { email: '', password: '' };

export default function Login() {
  usePageTitle('Login');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const expired = searchParams.get('expired') === '1';

  const validators = useMemo(() => ({
    email: (value) => (!value.trim()
      ? 'Please enter a valid email address.'
      : (!EMAIL_PATTERN.test(value.trim()) ? 'Please enter a valid email address.' : '')),
    password: (value) => (!value ? 'Password is required.' : ''),
  }), []);

  const form = useAuthForm(INITIAL, validators);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.validate()) return;

    form.setIsSubmitting(true);
    form.setFormError('');
    try {
      await login({ email: form.values.email.trim(), password: form.values.password });
      const from = searchParams.get('from');
      const safeFrom = from && from.startsWith('/') && !from.startsWith('//') ? from : '/';
      navigate(safeFrom, { replace: true });
    } catch (error) {
      form.applyServerErrors(error);
    } finally {
      form.setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Log in to access your wardrobe and AI stylist."
      errorBanner={
        expired && !form.formError
          ? 'Your session has expired. Please log in again.'
          : form.formError
      }
      formProps={{ onSubmit: handleSubmit, isSubmitting: form.isSubmitting, children: (
        <>
          <TextField
            name="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            iconClassName="bi bi-envelope"
            value={form.values.email}
            onChange={form.setValue('email')}
            error={form.errors.email}
          />
          <PasswordField
            name="password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={form.values.password}
            onChange={form.setValue('password')}
            error={form.errors.password}
          />
        </>
      ) }}
      submitLabel="Log In"
      submitBusyLabel="Logging in…"
      afterForm={(
        <a
          href="#"
          className="forgot-link"
          onClick={(event) => {
            event.preventDefault();
            window.alert("Password reset isn't available yet.");
          }}
        >
          Forgot Password?
        </a>
      )}
      footer={<>Don&apos;t have an account? <Link to="/signup">Sign Up</Link></>}
    />
  );
}
