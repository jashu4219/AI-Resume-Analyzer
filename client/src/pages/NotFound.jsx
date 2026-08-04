import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-lg flex-col items-center px-4 py-32 text-center">
      <p className="font-mono text-sm font-semibold text-brand-400">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Page not found</h1>
      <p className="mt-3 text-slate-400">
        That page does not exist. It may have been moved or never existed at all.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-500"
      >
        Back to home
      </Link>
    </section>
  );
}
