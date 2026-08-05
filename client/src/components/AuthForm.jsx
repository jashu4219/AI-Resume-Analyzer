import { Link } from 'react-router-dom';

import { AlertIcon, SparklesIcon } from './icons.jsx';
import { Spinner } from './Spinner.jsx';

/**
 * Shared chrome for the login and signup screens.
 *
 * Keeps the two pages visually identical and means an accessibility or styling
 * fix lands on both at once. The pages own their own fields and submit logic.
 */
export function AuthShell({ title, subtitle, error, onSubmit, submitting, submitLabel, children, footer }) {
  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-3 shadow-lg shadow-brand-600/25">
          <SparklesIcon className="h-6 w-6 text-white" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-slate-400">{subtitle}</p>
      </div>

      <div className="glass rounded-2xl p-6">
        {error && (
          <div
            role="alert"
            className="animate-fade-in mb-5 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-300"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {children}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? 'Please wait...' : submitLabel}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>
    </section>
  );
}

/** A labelled text input wired for validation messaging. */
export function AuthField({ id, label, type = 'text', value, onChange, placeholder, autoComplete, hint, error }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-xl border bg-white/5 px-4 py-3 text-white placeholder-slate-600 transition focus:bg-white/[0.07] focus:outline-none ${
          error ? 'border-rose-500/50' : 'border-white/10 focus:border-brand-500/50'
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AuthFooterLink({ prompt, to, label }) {
  return (
    <>
      {prompt}{' '}
      <Link to={to} className="font-medium text-brand-400 transition hover:text-brand-300">
        {label}
      </Link>
    </>
  );
}
