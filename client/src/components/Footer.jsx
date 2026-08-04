import { Link } from 'react-router-dom';

import { SparklesIcon } from './icons.jsx';

const SECTIONS = [
  {
    title: 'Product',
    links: [
      { label: 'Analyzer', to: '/analyzer' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Sign in', to: '/login' },
    ],
  },
  {
    title: 'Coming soon',
    links: [
      { label: 'Resume Builder', to: '/analyzer' },
      { label: 'Cover Letters', to: '/analyzer' },
      { label: 'Interview Coach', to: '/analyzer' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 font-semibold text-white">
              <span className="rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 p-2">
                <SparklesIcon className="h-4 w-4 text-white" />
              </span>
              <span className="text-lg tracking-tight">
                Resume<span className="text-brand-400">AI</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              AI-powered resume analysis that shows you exactly why you are being filtered out — and
              what to change before you apply.
            </p>
          </div>

          {SECTIONS.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-white">{section.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-slate-400 transition hover:text-brand-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-sm text-slate-500">
          © {new Date().getFullYear()} ResumeAI. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
