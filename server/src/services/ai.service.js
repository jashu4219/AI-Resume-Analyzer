import Groq from 'groq-sdk';

import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const groq = new Groq({ apiKey: env.groq.apiKey });

/**
 * Hard input caps. Llama 3.1 8B has a large context window, but resumes and JDs
 * beyond these lengths add cost and latency without improving the analysis —
 * and an unbounded prompt is a denial-of-wallet vector once we are public.
 */
const MAX_RESUME_CHARS = 15_000;
const MAX_JD_CHARS = 8_000;

const SYSTEM_PROMPT = `You are a senior technical recruiter and an expert on Applicant Tracking Systems (ATS).

You will be given a candidate's resume text and a job description. Evaluate how well the resume matches the job, exactly as a modern ATS plus a human recruiter would.

Respond with ONLY a JSON object matching this schema:

{
  "atsScore": <integer 0-100, how well this resume matches this specific job>,
  "summary": "<2-3 sentence recruiter verdict, written directly to the candidate>",
  "matchedSkills": ["<skills/technologies required by the job that ARE present in the resume>"],
  "missingSkills": ["<skills/technologies required by the job that are ABSENT from the resume>"],
  "strengths": ["<specific, evidence-based strengths of this resume for this job>"],
  "improvements": ["<specific, actionable rewrites or additions the candidate should make>"]
}

Rules:
- Score honestly. Reserve 90+ for genuinely exceptional matches. A typical decent match is 60-75.
- Base every point strictly on the resume text provided. Never invent experience.
- Each array must contain between 3 and 8 short entries. Use plain strings, not objects.
- "improvements" must be concrete actions ("Quantify the impact of the payments migration"), never vague advice ("improve your resume").
- Output raw JSON only. No markdown fences, no commentary.`;

/**
 * Runs the resume/JD analysis through Groq and returns a validated result.
 *
 * @param {{ resumeText: string, jobDescription: string }} input
 * @returns {Promise<object>} normalized analysis
 */
export async function analyzeResume({ resumeText, jobDescription }) {
  const startedAt = Date.now();

  const userPrompt = [
    '--- RESUME ---',
    truncate(resumeText, MAX_RESUME_CHARS),
    '',
    '--- JOB DESCRIPTION ---',
    truncate(jobDescription, MAX_JD_CHARS),
  ].join('\n');

  const completion = await callGroqWithRetry({
    model: env.groq.model,
    temperature: 0.2,
    max_tokens: 2_000,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
  });

  const raw = completion.choices?.[0]?.message?.content;

  if (!raw) {
    throw new AppError('The AI service returned an empty response. Please try again.', 502, {
      code: 'AI_EMPTY_RESPONSE',
    });
  }

  const parsed = parseJson(raw);

  return {
    ...normalizeAnalysis(parsed),
    meta: {
      model: completion.model ?? env.groq.model,
      tokensUsed: completion.usage?.total_tokens ?? 0,
      processingMs: Date.now() - startedAt,
    },
  };
}

/**
 * Retries once on transient failures (rate limits, upstream 5xx).
 * Client errors such as a bad API key fail immediately — retrying cannot help.
 */
async function callGroqWithRetry(payload, { attempt = 1 } = {}) {
  try {
    return await groq.chat.completions.create(payload);
  } catch (error) {
    const status = error?.status;
    const isTransient = status === 429 || (typeof status === 'number' && status >= 500);

    if (isTransient && attempt === 1) {
      await sleep(1_200);
      return callGroqWithRetry(payload, { attempt: 2 });
    }

    if (status === 401) {
      throw new AppError('AI service authentication failed. Check GROQ_API_KEY.', 502, {
        code: 'AI_AUTH_FAILED',
      });
    }

    if (status === 429) {
      throw new AppError('The AI service is rate limited right now. Please try again shortly.', 429, {
        code: 'AI_RATE_LIMITED',
      });
    }

    throw new AppError('The AI service is temporarily unavailable. Please try again.', 502, {
      code: 'AI_UNAVAILABLE',
    });
  }
}

/** JSON mode is reliable but not guaranteed; strip fences before giving up. */
function parseJson(raw) {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');

    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        /* fall through */
      }
    }

    throw new AppError('The AI returned an unreadable response. Please try again.', 502, {
      code: 'AI_BAD_JSON',
    });
  }
}

/**
 * Coerces model output into the exact shape the database expects.
 *
 * This layer is not optional. Models drift, and a schema violation here would
 * otherwise become a 500 on save — or worse, silently persist a malformed
 * document that breaks the dashboard for every later read.
 */
function normalizeAnalysis(parsed) {
  return {
    atsScore: clampScore(parsed?.atsScore),
    summary: typeof parsed?.summary === 'string' ? parsed.summary.trim().slice(0, 2_000) : '',
    matchedSkills: toStringArray(parsed?.matchedSkills),
    missingSkills: toStringArray(parsed?.missingSkills),
    strengths: toStringArray(parsed?.strengths),
    improvements: toStringArray(parsed?.improvements),
  };
}

function clampScore(value) {
  const score = Math.round(Number(value));
  if (!Number.isFinite(score)) return 0;
  return Math.min(100, Math.max(0, score));
}

/** Accepts strings, or the `{ skill: "React" }` objects models sometimes emit. */
function toStringArray(value, limit = 12) {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        return item.skill ?? item.name ?? item.title ?? item.text ?? item.value ?? '';
      }
      return '';
    })
    .map((item) => String(item).trim())
    .filter(Boolean)
    .slice(0, limit);
}

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max)}\n[...truncated]` : text;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
