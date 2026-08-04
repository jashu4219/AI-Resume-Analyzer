import { Router } from 'express';

import { createAnalysis } from '../controllers/analyze.controller.js';
import {
  deleteAnalysis,
  getAnalysis,
  getStats,
  listAnalyses,
} from '../controllers/history.controller.js';
import { uploadResume } from '../middleware/upload.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', uptime: process.uptime() });
});

router.post('/analyze', uploadResume, createAnalysis);

/** `/stats` is declared before `/:id` so it is not swallowed by the id route. */
router.get('/history', listAnalyses);
router.get('/history/stats', getStats);
router.get('/history/:id', getAnalysis);
router.delete('/history/:id', deleteAnalysis);

export default router;
