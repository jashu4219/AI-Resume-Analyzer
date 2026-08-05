import { Router } from 'express';

import { createAnalysis } from '../controllers/analyze.controller.js';
import { login, me, register } from '../controllers/auth.controller.js';
import {
  deleteAnalysis,
  getAnalysis,
  getStats,
  listAnalyses,
} from '../controllers/history.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', uptime: process.uptime() });
});

router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/me', requireAuth, me);

/**
 * Analysis routes use `optionalAuth`, not `requireAuth`.
 *
 * Signed-in callers get their analyses stamped with their user id and every
 * read scoped to them. Anonymous callers keep working exactly as before, which
 * preserves the "no sign-up required" promise on the landing page and means
 * this commit breaks nothing that already worked.
 *
 * TRADEOFF: anonymous analyses all share the `userId: null` bucket, so any
 * anonymous visitor can see and delete any other anonymous visitor's records.
 * That was already true before authentication existed, but it must not ship to
 * production. Swap `optionalAuth` for `requireAuth` on these five routes once
 * the client sends tokens.
 */
router.post('/analyze', optionalAuth, uploadResume, createAnalysis);

/** `/stats` is declared before `/:id` so it is not swallowed by the id route. */
router.get('/history', optionalAuth, listAnalyses);
router.get('/history/stats', optionalAuth, getStats);
router.get('/history/:id', optionalAuth, getAnalysis);
router.delete('/history/:id', optionalAuth, deleteAnalysis);

export default router;
