import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/forms/AuthLayout';
import { PasswordField } from '../components/forms/PasswordField';
import { TextField } from '../components/forms/TextField';
import { useAuth } from '../context/AuthContext';
import { useAuthForm, firstPasswordProblem } from '../hooks/useAuthForm';
import { usePageTitle } from '../hooks/usePageTitle';
import { EMAIL_PATTERN } from '../utils/format';

const INITIAL = { name: '', email: '', phone: '', password: '', confirm: '' };

export default function Signup() {
  usePageTitle('Sign Up');
  const navigate = useNavigate();
  const { signup } = useAuth();

  const validators = useMemo(() => ({
    name: (value) => (!value.trim() ? 'Full name cannot be empty.' : ''),
    email: (value) => (!value.trim() || !EMAIL_PATTERN.test(value.trim())
      ? 'Please enter a valid email address.'
      : ''),
    phone: () => '',
    password: (value) => firstPasswordProblem(value),
    confirm: (value, values) => (value !== values.password ? 'Passwords do not match.' : ''),
  }), []);

  const form = useAuthForm(INITIAL, validators);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.validate()) return;

    form.setIsSubmitting(true);
    form.setFormError('');
    try {
      await signup({
        name: form.values.name.trim(),
        email: form.values.email.trim(),
        password: form.values.password,
        phone: form.values.phone.trim(),
      });
      // Same post-signup flow as the original app: collect style preferences.
      navigate('/profile/edit', { replace: true });
    } catch (error) {
      form.applyServerErrors(error);
    } finally {
      form.setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create Your Account"
      subtitle="Start building your digital wardrobe and let AI elevate your style."
      errorBanner={form.formError}
      formProps={{ onSubmit: handleSubmit, isSubmitting: form.isSubmitting, children: (
        <>
          <TextField
            name="name"
            label="Full Name"
            placeholder="Jane Doe"
            autoComplete="name"
            iconClassName="bi bi-person"
            value={form.values.name}
            onChange={form.setValue('name')}
            error={form.errors.name}
          />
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
          <TextField
            name="phone"
            label="Phone"
            hint="(optional)"
            type="tel"
            placeholder="+91 98765 43210"
            autoComplete="tel"
            iconClassName="bi bi-telephone"
            value={form.values.phone}
            onChange={form.setValue('phone')}
            error={form.errors.phone}
            required={false}
          />
          <PasswordField
            name="password"
            label="Password"
            placeholder="Min. 8 characters"
            autoComplete="new-password"
            value={form.values.password}
            onChange={form.setValue('password')}
            error={form.errors.password}
          />
          <PasswordField
            name="confirm"
            label="Confirm Password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={form.values.confirm}
            onChange={form.setValue('confirm')}
            error={form.errors.confirm}
          />
        </>
      ) }}
      submitLabel="Create Account"
      submitBusyLabel="Creating account…"
      footer={<>Already have an account? <Link to="/login">Log In</Link></>}
    />
  );
}
