import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { AuthField, AuthFooterLink, AuthShell } from '../components/AuthForm.jsx';
import { useAuth } from '../hooks/useAuth.js';

const MIN_PASSWORD_LENGTH = 8;

export default function Signup() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
  };

  /**
   * Client-side validation mirrors the server's rules to give instant feedback.
   * It is a convenience, not a control — the server validates independently and
   * is the only thing that actually enforces these.
   */
  function validate() {
    const errors = {};

    if (!form.name.trim()) errors.name = 'Please enter your name.';
    if (!form.email.trim()) errors.email = 'Please enter your email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      errors.email = 'That does not look like a valid email address.';

    if (!form.password) errors.password = 'Please choose a password.';
    else if (form.password.length < MIN_PASSWORD_LENGTH)
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;

    if (form.confirmPassword !== form.password)
      errors.confirmPassword = 'Those passwords do not match.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError('');

    if (!validate()) return;

    setSubmitting(true);

    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      // A duplicate email is the common case and belongs on the field itself.
      if (requestError.code === 'DUPLICATE_KEY') {
        setFieldErrors((current) => ({
          ...current,
          email: 'An account with that email already exists.',
        }));
      } else {
        setError(requestError.message || 'Could not create your account. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save every analysis and track your progress."
      error={error}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel="Create account"
      footer={<AuthFooterLink prompt="Already have an account?" to="/login" label="Sign in" />}
    >
      <AuthField
        id="name"
        label="Name"
        value={form.name}
        onChange={update('name')}
        placeholder="Jaswanth Reddy"
        autoComplete="name"
        error={fieldErrors.name}
      />
      <AuthField
        id="email"
        label="Email"
        type="email"
        value={form.email}
        onChange={update('email')}
        placeholder="you@example.com"
        autoComplete="email"
        error={fieldErrors.email}
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        value={form.password}
        onChange={update('password')}
        placeholder="••••••••"
        autoComplete="new-password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={fieldErrors.password}
      />
      <AuthField
        id="confirmPassword"
        label="Confirm password"
        type="password"
        value={form.confirmPassword}
        onChange={update('confirmPassword')}
        placeholder="••••••••"
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />
    </AuthShell>
  );
}
