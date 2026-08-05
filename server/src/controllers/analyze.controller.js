import { Analysis } from '../models/Analysis.js';
import { analyzeResume } from '../services/ai.service.js';
import { extractTextFromPdf } from '../services/pdf.service.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const MIN_JD_CHARS = 50;

/**
 * POST /api/analyze
 * multipart/form-data: resume=<pdf>, jobDescription=<string>, jobTitle=<string?>
 */
export const createAnalysis = asyncHandler(async (req, res) => {
  const file = req.file;
  const jobDescription = (req.body?.jobDescription ?? '').trim();
  const jobTitle = (req.body?.jobTitle ?? '').trim();

  if (!file) {
    throw new AppError('Please attach a resume PDF.', 400, { code: 'RESUME_REQUIRED' });
  }

  if (jobDescription.length < MIN_JD_CHARS) {
    throw new AppError(
      `Please paste a fuller job description (at least ${MIN_JD_CHARS} characters) so the analysis is meaningful.`,
      400,
      { code: 'JOB_DESCRIPTION_TOO_SHORT' },
    );
  }

  // 1. Extract — cheap and local, so it runs before we spend an AI call.
  const { text: resumeText, pageCount } = await extractTextFromPdf(file.buffer);

  // 2. Analyze.
  const result = await analyzeResume({ resumeText, jobDescription });

  // 3. Persist. A save failure must not lose the user's result, so we return
  //    the analysis either way and only flag that history is unavailable.
  let saved = null;
  let persisted = true;

  try {
    saved = await Analysis.create({
      // Stamps ownership when the caller is signed in; null for anonymous use.
      userId: req.user?._id ?? null,
      resumeName: file.originalname,
      jobTitle,
      jobDescription,
      resumeText,
      atsScore: result.atsScore,
      summary: result.summary,
      matchedSkills: result.matchedSkills,
      missingSkills: result.missingSkills,
      strengths: result.strengths,
      improvements: result.improvements,
      meta: { ...result.meta, pageCount },
    });
  } catch (error) {
    persisted = false;
    console.error('[analyze] failed to persist analysis:', error);
  }

  res.status(201).json({
    success: true,
    persisted,
    data: saved
      ? saved.toJSON()
      : {
          id: null,
          resumeName: file.originalname,
          jobTitle,
          jobDescription,
          ...result,
          createdAt: new Date().toISOString(),
        },
  });
});
