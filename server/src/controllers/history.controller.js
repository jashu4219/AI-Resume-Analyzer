import { Analysis } from '../models/Analysis.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MAX_LIMIT = 50;

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  highest: { atsScore: -1, createdAt: -1 },
  lowest: { atsScore: 1, createdAt: -1 },
};

/**
 * GET /api/history
 * Query: search, minScore, maxScore, sort, page, limit
 *
 * Filtering and pagination happen in MongoDB, not in the browser. Fetching every
 * document and filtering client-side works at 20 records and collapses at 2,000.
 */
export const listAnalyses = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const sort = SORT_OPTIONS[req.query.sort] ?? SORT_OPTIONS.newest;

  const filter = {};

  const search = (req.query.search ?? '').trim();
  if (search) {
    const safe = escapeRegex(search);
    filter.$or = [
      { resumeName: { $regex: safe, $options: 'i' } },
      { jobTitle: { $regex: safe, $options: 'i' } },
      { jobDescription: { $regex: safe, $options: 'i' } },
    ];
  }

  const minScore = Number.parseInt(req.query.minScore, 10);
  const maxScore = Number.parseInt(req.query.maxScore, 10);
  if (Number.isFinite(minScore) || Number.isFinite(maxScore)) {
    filter.atsScore = {};
    if (Number.isFinite(minScore)) filter.atsScore.$gte = minScore;
    if (Number.isFinite(maxScore)) filter.atsScore.$lte = maxScore;
  }

  const [items, total] = await Promise.all([
    Analysis.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Analysis.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items.map(serialize),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasMore: page * limit < total,
    },
  });
});

/** GET /api/history/stats — aggregated in the database, in one round trip. */
export const getStats = asyncHandler(async (_req, res) => {
  const [result] = await Analysis.aggregate([
    {
      $group: {
        _id: null,
        totalAnalyses: { $sum: 1 },
        averageScore: { $avg: '$atsScore' },
        bestScore: { $max: '$atsScore' },
        totalMissingSkills: { $sum: { $size: '$missingSkills' } },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      totalAnalyses: result?.totalAnalyses ?? 0,
      averageScore: result?.averageScore ? Math.round(result.averageScore) : 0,
      bestScore: result?.bestScore ?? 0,
      totalMissingSkills: result?.totalMissingSkills ?? 0,
    },
  });
});

/** GET /api/history/:id */
export const getAnalysis = asyncHandler(async (req, res) => {
  const analysis = await Analysis.findById(req.params.id).lean();

  if (!analysis) {
    throw new AppError('Analysis not found.', 404, { code: 'ANALYSIS_NOT_FOUND' });
  }

  res.json({ success: true, data: serialize(analysis) });
});

/** DELETE /api/history/:id */
export const deleteAnalysis = asyncHandler(async (req, res) => {
  const deleted = await Analysis.findByIdAndDelete(req.params.id);

  if (!deleted) {
    throw new AppError('Analysis not found.', 404, { code: 'ANALYSIS_NOT_FOUND' });
  }

  res.json({ success: true, data: { id: req.params.id } });
});

/** `.lean()` bypasses the schema transform, so normalize _id -> id here. */
function serialize(doc) {
  const { _id, __v, ...rest } = doc;
  return { ...rest, id: String(_id) };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
