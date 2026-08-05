import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { AnalysisResult } from '../components/AnalysisResult.jsx';
import { Spinner } from '../components/Spinner.jsx';
import {
  AlertIcon,
  CloseIcon,
  FileTextIcon,
  SparklesIcon,
  UploadIcon,
} from '../components/icons.jsx';
import { analyzeResume } from '../lib/api.js';
import { formatBytes } from '../lib/format.js';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MIN_JD_CHARS = 50;

/** Mirrors the server-side messages while the AI call is in flight. */
const PROGRESS_STAGES = [
  'Extracting text from your resume...',
  'Reading the job requirements...',
  'Scoring against ATS criteria...',
  'Writing your recommendations...',
];

export default function Analyzer() {
  const [file, setFile] = useState(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [stage, setStage] = useState(0);

  const inputRef = useRef(null);
  const resultRef = useRef(null);
  const abortRef = useRef(null);

  /** Rotate status copy so a 10s wait does not look like a frozen page. */
  useEffect(() => {
    if (!loading) {
      setStage(0);
      return undefined;
    }

    const timer = setInterval(() => {
      setStage((current) => Math.min(current + 1, PROGRESS_STAGES.length - 1));
    }, 2_200);

    return () => clearInterval(timer);
  }, [loading]);

  /** Abort any in-flight request if the user navigates away mid-analysis. */
  useEffect(() => () => abortRef.current?.abort(), []);

  const selectFile = useCallback((candidate) => {
    setError('');

    if (!candidate) return;

    const isPdf =
      candidate.type === 'application/pdf' || candidate.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setError('Only PDF resumes are supported.');
      return;
    }

    if (candidate.size > MAX_FILE_BYTES) {
      setError(`That file is ${formatBytes(candidate.size)}. The maximum size is 5 MB.`);
      return;
    }

    setFile(candidate);
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      setDragging(false);
      selectFile(event.dataTransfer.files?.[0]);
    },
    [selectFile],
  );

  const canSubmit = file && jobDescription.trim().length >= MIN_JD_CHARS && !loading;

  async function onSubmit(event) {
    event.preventDefault();

    if (!file) {
      setError('Please attach your resume PDF.');
      return;
    }

    if (jobDescription.trim().length < MIN_JD_CHARS) {
      setError(`Please paste at least ${MIN_JD_CHARS} characters of the job description.`);
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    try {
      const response = await analyzeResume({
        file,
        jobDescription: jobDescription.trim(),
        jobTitle: jobTitle.trim(),
        signal: abortRef.current.signal,
      });

      setResult(response.data);

      if (response.persisted === false) {
        setError('Your analysis is ready, but it could not be saved to your history.');
      }

      // Let the result paint before scrolling to it.
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
    } catch (requestError) {
      // Cancelled by unmount or a resubmit — not something to show the user.
      if (requestError.code === 'CANCELLED') return;
      setError(requestError.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null);
    setJobTitle('');
    setJobDescription('');
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Resume Analyzer
        </h1>
        <p className="mt-3 text-slate-400">
          Upload your resume and paste the job description. You will get an ATS score, missing
          skills and specific rewrites in seconds.
        </p>
      </header>

      <form onSubmit={onSubmit} className="space-y-6">
        {/* Upload */}
        <div className="glass rounded-2xl p-6">
          <label className="mb-3 block text-sm font-semibold text-white">
            Resume <span className="font-normal text-slate-500">(PDF, max 5 MB)</span>
          </label>

          {file ? (
            <div className="flex items-center gap-4 rounded-xl border border-brand-500/30 bg-brand-500/10 p-4">
              <span className="rounded-lg bg-brand-500/20 p-2.5 text-brand-300">
                <FileTextIcon />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">{file.name}</p>
                <p className="text-sm text-slate-400">{formatBytes(file.size)}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = '';
                }}
                aria-label="Remove file"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <CloseIcon />
              </button>
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  inputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
                dragging
                  ? 'border-brand-400 bg-brand-500/10'
                  : 'border-white/15 hover:border-brand-500/50 hover:bg-white/[0.03]'
              }`}
            >
              <span className="rounded-2xl border border-white/10 bg-white/5 p-4 text-brand-400">
                <UploadIcon className="h-6 w-6" />
              </span>
              <p className="mt-4 font-medium text-white">
                Drop your resume here, or <span className="text-brand-400">browse</span>
              </p>
              <p className="mt-1 text-sm text-slate-500">Text-based PDF only · Max 5 MB</p>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(event) => selectFile(event.target.files?.[0])}
          />
        </div>

        {/* Job details */}
        <div className="glass space-y-5 rounded-2xl p-6">
          <div>
            <label htmlFor="jobTitle" className="mb-2 block text-sm font-semibold text-white">
              Job title <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="jobTitle"
              type="text"
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
              placeholder="Senior Frontend Engineer"
              maxLength={200}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-600 transition focus:border-brand-500/50 focus:bg-white/[0.07] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <label htmlFor="jobDescription" className="text-sm font-semibold text-white">
                Job description
              </label>
              <span
                className={`text-xs tabular-nums ${
                  jobDescription.trim().length >= MIN_JD_CHARS ? 'text-slate-500' : 'text-amber-500'
                }`}
              >
                {jobDescription.trim().length} / {MIN_JD_CHARS} min
              </span>
            </div>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              rows={10}
              maxLength={20_000}
              placeholder="Paste the full job posting here — responsibilities, requirements and preferred qualifications. The more complete it is, the more accurate your analysis."
              className="w-full resize-y rounded-xl border border-white/10 bg-white/5 px-4 py-3 leading-relaxed text-white placeholder-slate-600 transition focus:border-brand-500/50 focus:bg-white/[0.07] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="animate-fade-in flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {loading ? <Spinner /> : <SparklesIcon className="h-5 w-5" />}
            {loading ? 'Analyzing...' : 'Analyze my resume'}
          </button>

          {(result || file) && !loading && (
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-white/10 px-6 py-3.5 font-medium text-slate-300 transition hover:bg-white/5"
            >
              Start over
            </button>
          )}
        </div>

        {loading && (
          <p className="animate-fade-in text-center text-sm text-slate-500">
            {PROGRESS_STAGES[stage]}
          </p>
        )}
      </form>

      {result && (
        <div ref={resultRef} className="animate-fade-up mt-14 scroll-mt-24">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Your analysis</h2>
            <Link
              to="/dashboard"
              className="text-sm font-medium text-brand-400 transition hover:text-brand-300"
            >
              View all analyses →
            </Link>
          </div>

          <AnalysisResult analysis={result} />
        </div>
      )}
    </section>
  );
}
