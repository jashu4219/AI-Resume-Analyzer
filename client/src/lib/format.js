/**
 * Score banding is defined once, here, so the ring, the badge, the card border
 * and the dashboard stats can never disagree about what "a good score" means.
 */
export function scoreTone(score) {
  if (score >= 80) {
    return {
      label: 'Strong match',
      text: 'text-emerald-400',
      stroke: 'var(--color-score-high)',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
    };
  }

  if (score >= 60) {
    return {
      label: 'Moderate match',
      text: 'text-amber-400',
      stroke: 'var(--color-score-mid)',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
    };
  }

  return {
    label: 'Needs work',
    text: 'text-rose-400',
    stroke: 'var(--color-score-low)',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
  };
}

export function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(value) {
  if (!value) return '';

  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.round(diffMs / 60_000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;

  return formatDate(value);
}

export function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  const kb = bytes / 1024;
  return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
}

/** Strips the extension so long PDF filenames read as titles in the UI. */
export function prettifyFileName(name = '') {
  return name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || 'Untitled resume';
}
