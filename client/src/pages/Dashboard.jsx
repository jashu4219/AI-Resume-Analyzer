import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { AnalysisCard } from '../components/AnalysisCard.jsx';
import { AnalysisModal } from '../components/AnalysisModal.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { SkeletonCard } from '../components/Spinner.jsx';
import { StatCard } from '../components/StatCard.jsx';
import {
  AlertIcon,
  AwardIcon,
  FileTextIcon,
  LayersIcon,
  SearchIcon,
  TargetIcon,
} from '../components/icons.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { deleteAnalysis, fetchHistory, fetchStats } from '../lib/api.js';
import { prettifyFileName } from '../lib/format.js';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest', label: 'Highest score' },
  { value: 'lowest', label: 'Lowest score' },
];

const SCORE_FILTERS = [
  { value: 'all', label: 'All scores' },
  { value: 'high', label: '80+', minScore: 80 },
  { value: 'mid', label: '60–79', minScore: 60, maxScore: 79 },
  { value: 'low', label: 'Under 60', maxScore: 59 },
];

const PAGE_SIZE = 9;

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [scoreFilter, setScoreFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebouncedValue(search);

  /** Any filter change invalidates the current page number. */
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sort, scoreFilter]);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');

    const band = SCORE_FILTERS.find((option) => option.value === scoreFilter);

    try {
      const response = await fetchHistory({
        search: debouncedSearch,
        sort,
        minScore: band?.minScore,
        maxScore: band?.maxScore,
        page,
        limit: PAGE_SIZE,
      });

      setItems(response.data);
      setPagination(response.pagination);
    } catch (requestError) {
      setError(requestError.message);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sort, scoreFilter, page]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const loadStats = useCallback(async () => {
    try {
      const response = await fetchStats();
      setStats(response.data);
    } catch {
      // Stats are supplementary — a failure here must not blank the dashboard.
      setStats(null);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  async function confirmDelete() {
    if (!pendingDelete) return;

    setDeleting(true);

    try {
      await deleteAnalysis(pendingDelete.id);

      // Optimistically drop it, then resync so counts and paging stay correct.
      setItems((current) => current.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
      setSelected((current) => (current?.id === pendingDelete.id ? null : current));
      await Promise.all([loadHistory(), loadStats()]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeleting(false);
    }
  }

  const isFiltered = Boolean(debouncedSearch) || scoreFilter !== 'all';
  const hasNoData = !loading && items.length === 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Dashboard</h1>
          <p className="mt-3 text-slate-400">
            Every analysis you have run, searchable and scored.
          </p>
        </div>
        <Link
          to="/analyzer"
          className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-500"
        >
          New analysis
        </Link>
      </header>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FileTextIcon} label="Total analyses" value={stats?.totalAnalyses ?? 0} />
        <StatCard
          icon={TargetIcon}
          label="Average score"
          value={stats?.averageScore ?? 0}
          suffix="/100"
          accent="text-amber-400"
        />
        <StatCard
          icon={AwardIcon}
          label="Best score"
          value={stats?.bestScore ?? 0}
          suffix="/100"
          accent="text-emerald-400"
        />
        <StatCard
          icon={LayersIcon}
          label="Skill gaps found"
          value={stats?.totalMissingSkills ?? 0}
          accent="text-rose-400"
        />
      </div>

      {/* Controls */}
      <div className="glass mb-6 flex flex-col gap-3 rounded-2xl p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by resume, role or job description..."
            aria-label="Search analyses"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-4 pl-10 text-sm text-white placeholder-slate-600 transition focus:border-brand-500/50 focus:outline-none"
          />
        </div>

        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/5 p-1">
          {SCORE_FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setScoreFilter(option.value)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                scoreFilter === option.value
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Sort analyses"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white transition focus:border-brand-500/50 focus:outline-none"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value} className="bg-ink-900">
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300"
        >
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : hasNoData ? (
        <EmptyState
          icon={isFiltered ? SearchIcon : FileTextIcon}
          title={isFiltered ? 'No matching analyses' : 'No analyses yet'}
          description={
            isFiltered
              ? 'Try a different search term or clear your filters.'
              : 'Upload your first resume and see how it scores against a real job description.'
          }
          action={
            isFiltered ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setScoreFilter('all');
                }}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
              >
                Clear filters
              </button>
            ) : (
              <Link
                to="/analyzer"
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500"
              >
                Analyze a resume
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((analysis) => (
              <AnalysisCard
                key={analysis.id}
                analysis={analysis}
                onOpen={setSelected}
                onDelete={setPendingDelete}
              />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((current) => current + 1)}
                disabled={!pagination.hasMore}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}

      <AnalysisModal
        analysis={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        busy={deleting}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
        title="Delete this analysis?"
        message={
          pendingDelete
            ? `"${prettifyFileName(pendingDelete.resumeName)}" will be permanently removed. This cannot be undone.`
            : ''
        }
      />
    </section>
  );
}
