import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { AuthField, AuthFooterLink, AuthShell } from '../components/AuthForm.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /**
   * Where to land after signing in.
   *
   * ProtectedRoute stores the page the user was originally trying to reach, so
   * a deep link survives the detour through login instead of always dumping
   * them on the dashboard.
   */
  const redirectTo = location.state?.from?.pathname ?? '/dashboard';

  async function onSubmit(event) {
    event.preventDefault();

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await login({ email: email.trim(), password });
      // `replace` keeps /login out of history, so Back does not return here.
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Could not sign you in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see your saved analyses."
      error={error}
      onSubmit={onSubmit}
      submitting={submitting}
      submitLabel="Sign in"
      footer={<AuthFooterLink prompt="New to ResumeAI?" to="/signup" label="Create an account" />}
    >
      <AuthField
        id="email"
        label="Email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
      />
      <AuthField
        id="password"
        label="Password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="••••••••"
        autoComplete="current-password"
      />
    </AuthShell>
  );
}
