import { formatDate, prettifyFileName } from '../lib/format.js';
import { AnalysisResult } from './AnalysisResult.jsx';
import { Modal } from './Modal.jsx';

/**
 * Full analysis detail.
 *
 * The list endpoint already returns every field except the raw resume text, so
 * opening this modal costs zero network requests — the record is passed
 * straight through and renders instantly.
 */
export function AnalysisModal({ analysis, open, onClose }) {
  return (
    <Modal
      open={open && Boolean(analysis)}
      onClose={onClose}
      title={analysis ? prettifyFileName(analysis.resumeName) : ''}
      subtitle={
        analysis
          ? [analysis.jobTitle || 'Untitled role', formatDate(analysis.createdAt)]
              .filter(Boolean)
              .join(' · ')
          : ''
      }
    >
      <AnalysisResult analysis={analysis} />

      {analysis?.jobDescription && (
        <details className="glass mt-6 rounded-2xl p-5">
          <summary className="cursor-pointer text-sm font-semibold tracking-wide text-slate-300 uppercase select-none">
            Job Description
          </summary>
          <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-400">
            {analysis.jobDescription}
          </p>
        </details>
      )}
    </Modal>
  );
}
