import { Link } from 'react-router-dom';

import { ResumeScanDemo } from '../components/ResumeScanDemo.jsx';
import { ArrowRightIcon, UploadIcon } from '../components/icons.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Home() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0];

  return (
    <>
      {/* Hero — a warm greeting instead of a headline */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pt-16 pb-14 sm:px-6 lg:px-8 lg:pt-24">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="animate-fade-up text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              Hi{firstName ? ` ${firstName}` : ''}, welcome{' '}
              <span className="inline-block origin-[70%_70%] animate-[wave_2.4s_ease-in-out_1] motion-reduce:animate-none">
                👋
              </span>
            </h1>
            <p className="animate-fade-up mt-4 text-lg text-muted">
              Let's see how your resume scores. Upload it with a job description and get your ATS
              match in seconds.
            </p>

            <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/analyzer"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:bg-brand-500 sm:w-auto"
              >
                Upload resume
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/dashboard"
                className="glass glass-hover inline-flex w-full items-center justify-center rounded-xl px-6 py-3.5 font-medium text-ink sm:w-auto"
              >
                View dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — animated demo */}
      <section className="mx-auto max-w-7xl px-4 pt-4 pb-24 sm:px-6 lg:px-8">
        <ResumeScanDemo />
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="glass relative overflow-hidden rounded-3xl px-8 py-16 text-center">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                'radial-gradient(35rem 20rem at 50% 0%, rgb(37 99 235 / 0.35), transparent 70%)',
            }}
          />
          <div className="relative">
            <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Your next application deserves better odds.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Upload a resume, paste a job description, and see your score in seconds.
            </p>
            <Link
              to="/analyzer"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:bg-brand-500"
            >
              <UploadIcon className="h-4 w-4" />
              Upload resume
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
