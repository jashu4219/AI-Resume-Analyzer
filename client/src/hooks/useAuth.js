import { useContext } from 'react';

import { AuthContext } from '../context/AuthContext.jsx';

/**
 * Access the current auth state.
 *
 * Lives in its own file rather than beside the provider so the context module
 * only exports components — which keeps React Fast Refresh working during
 * development instead of forcing a full reload on every edit.
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>.');
  }

  return context;
}
