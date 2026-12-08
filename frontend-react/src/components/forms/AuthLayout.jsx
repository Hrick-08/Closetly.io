import { useNavigate } from 'react-router-dom';
import { Icon } from '../common/Icon';
import { PasswordField } from '../forms/PasswordField';
import { TextField } from '../forms/TextField';
import { Alert } from '../ui/Alert';
import { AssistantWidget } from '../layout/AssistantWidget';

/**
 * Shared layout for Login / Sign-up. `renderForm` receives the form state
 * helpers so the page owns only its fields, while validation display,
 * error banner and submit state stay consistent.
 */
export function AuthLayout({
  title,
  subtitle,
  errorBanner,
  formProps,
  submitLabel,
  submitBusyLabel,
  footer,
  afterForm,
  divider = true,
}) {
  const navigate = useNavigate();

  return (
    <>
      <main id="main-content" className="auth-page">
        <div className="auth-card">
          <button
            type="button"
            className="auth-brand"
            onClick={() => navigate('/')}
            aria-label="Go to Closetly home"
          >
            <img src="/assets/closetly-logo.png" alt="" className="auth-brand-icon" />
            <span className="auth-brand-name">Closetly</span>
          </button>

          <h1 className="auth-heading">{title}</h1>
          <p className="auth-sub">{subtitle}</p>

          {errorBanner && <Alert type="error" className="auth-form-error">{errorBanner}</Alert>}

          <form className="auth-form" noValidate onSubmit={formProps.onSubmit}>
            {formProps.children}
            <button type="submit" className="auth-submit" disabled={formProps.isSubmitting}>
              {formProps.isSubmitting ? submitBusyLabel : submitLabel}
            </button>
          </form>

          {afterForm}
          {divider && <div className="auth-divider">or</div>}
          <p className="auth-footer">{footer}</p>
        </div>
      </main>
      <AssistantWidget showForGuests />
    </>
  );
}

export { TextField, PasswordField, Icon };
export default AuthLayout;
