import { Link } from 'react-router-dom';

import { AlertIcon, SparklesIcon } from '../components/icons.jsx';

/**
 * Placeholder sign-in screen.
 *
 * The form is intentionally inert — it is deliberately NOT wired to any
 * endpoint, because a login box that appears to work but does not authenticate
 * teaches users to trust a control that offers no protection. It ships disabled
 * until real auth lands (Phase 2), with the data model already carrying the
 * nullable `userId` it will scope against.
 */
export default function Login() {
  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-20 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-3 shadow-lg shadow-brand-600/25">
          <SparklesIcon className="h-6 w-6 text-white" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">Welcome back</h1>
        <p className="mt-2 text-slate-400">Sign in to sync your analyses across devices.</p>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-300">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Accounts are not live yet. ResumeAI currently works without an account — your analyses
            are saved and available on the dashboard.
          </span>
        </div>

        <form className="space-y-4" onSubmit={(event) => event.preventDefault()}>
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              disabled
              placeholder="you@example.com"
              className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-600 opacity-60"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              disabled
              placeholder="••••••••"
              className="w-full cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-600 opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled
            className="w-full cursor-not-allowed rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white opacity-40"
          >
            Sign in
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        <Link to="/analyzer" className="font-medium text-brand-400 transition hover:text-brand-300">
          Continue without an account →
        </Link>
      </p>
    </section>
  );
}
