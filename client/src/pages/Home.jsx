import { Link } from 'react-router-dom';

import {
  ArrowRightIcon,
  FileTextIcon,
  LayersIcon,
  ShieldIcon,
  SparklesIcon,
  TargetIcon,
  TrendingUpIcon,
  ZapIcon,
} from '../components/icons.jsx';

const FEATURES = [
  {
    icon: TargetIcon,
    title: 'ATS Match Scoring',
    body: 'Get a 0–100 score for how well your resume matches a specific job — the same signal recruiters screen on.',
  },
  {
    icon: LayersIcon,
    title: 'Missing Skill Detection',
    body: 'See exactly which required skills your resume never mentions, so you know what to add before applying.',
  },
  {
    icon: TrendingUpIcon,
    title: 'Actionable Rewrites',
    body: 'Concrete line-level suggestions, not generic advice. Every recommendation is something you can act on today.',
  },
  {
    icon: ZapIcon,
    title: 'Results in Seconds',
    body: 'Powered by Llama 3.1 on Groq. Full analysis returns faster than you can re-read your own resume.',
  },
  {
    icon: ShieldIcon,
    title: 'Private by Design',
    body: 'Your resume is parsed in memory and never written to disk. We store the analysis, not your file.',
  },
  {
    icon: FileTextIcon,
    title: 'Analysis History',
    body: 'Every analysis is saved and searchable, so you can track how your resume improves across versions.',
  },
];

const STATS = [
  { value: '98%', label: 'of resumes are screened by ATS software' },
  { value: '7s', label: 'average recruiter scan time per resume' },
  { value: '3x', label: 'more interviews from a tailored resume' },
];

const STEPS = [
  { step: '01', title: 'Upload your resume', body: 'Drop in any text-based PDF. Parsing happens instantly.' },
  { step: '02', title: 'Paste the job description', body: 'The full posting — the more detail, the sharper the analysis.' },
  { step: '03', title: 'Get your report', body: 'Score, missing skills, strengths and rewrites in seconds.' },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-24 sm:px-6 lg:px-8 lg:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="animate-fade-up glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-slate-300">
              <SparklesIcon className="h-4 w-4 text-brand-400" />
              Powered by Llama 3.1 on Groq
            </span>

            <h1 className="animate-fade-up mt-8 text-4xl leading-[1.1] font-semibold tracking-tight text-white sm:text-6xl">
              Stop guessing why you
              <br />
              <span className="gradient-text">never hear back.</span>
            </h1>

            <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-400">
              ResumeAI reads your resume the way an applicant tracking system does, scores it against
              the job you actually want, and tells you precisely what to fix.
            </p>

            <div className="animate-fade-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/analyzer"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:bg-brand-500 sm:w-auto"
              >
                Analyze my resume free
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/dashboard"
                className="glass glass-hover inline-flex w-full items-center justify-center rounded-xl px-6 py-3.5 font-medium text-white sm:w-auto"
              >
                View dashboard
              </Link>
            </div>

            <p className="mt-5 text-sm text-slate-500">No sign-up required · PDF only · Free</p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="glass grid gap-8 rounded-3xl px-8 py-10 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-semibold tracking-tight text-white">{stat.value}</p>
              <p className="mx-auto mt-2 max-w-[15rem] text-sm leading-relaxed text-slate-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Everything you need to get past the filter
          </h2>
          <p className="mt-4 text-slate-400">
            Built on the signals that actually decide whether a human ever sees your resume.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="glass glass-hover rounded-2xl p-6">
              <span className="inline-flex rounded-xl border border-white/10 bg-white/5 p-3 text-brand-400">
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Three steps. Under a minute.
          </h2>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {STEPS.map((item) => (
            <div key={item.step} className="glass rounded-2xl p-6">
              <span className="font-mono text-sm font-semibold text-brand-400">{item.step}</span>
              <h3 className="mt-3 font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.body}</p>
            </div>
          ))}
        </div>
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
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Your next application deserves better odds.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-slate-400">
              Upload a resume, paste a job description, and see your score in seconds.
            </p>
            <Link
              to="/analyzer"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:bg-brand-500"
            >
              Get my ATS score
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
