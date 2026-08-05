import dotenv from 'dotenv';

dotenv.config();

/**
 * Fail fast on misconfiguration.
 *
 * A server that boots without its API key only fails later, on a user's first
 * upload, as a confusing 500. Validating here turns that into a clear startup
 * error — the single cheapest reliability win in the whole codebase.
 */
const REQUIRED = ['MONGODB_URI', 'GROQ_API_KEY', 'JWT_SECRET'];

const missing = REQUIRED.filter((key) => !process.env[key]?.trim());

if (missing.length > 0) {
  console.error(
    `\n[config] Missing required environment variable(s): ${missing.join(', ')}\n` +
      `[config] Copy server/.env.example to server/.env and fill in the values.\n`,
  );
  process.exit(1);
}

/**
 * A short signing secret is brute-forceable offline, and a forged token is a
 * full account takeover. Refuse to boot rather than issue weak tokens.
 */
const MIN_SECRET_LENGTH = 32;

if (process.env.JWT_SECRET.trim().length < MIN_SECRET_LENGTH) {
  console.error(
    `\n[config] JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters.\n` +
      `[config] Generate one with:\n` +
      `[config]   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"\n`,
  );
  process.exit(1);
}

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  // Default 5001, not 5000: macOS AirPlay Receiver occupies 5000 and returns a
  // silent 403 that is easily mistaken for an application bug.
  port: toInt(process.env.PORT, 5001),

  mongoUri: process.env.MONGODB_URI.trim(),

  groq: {
    apiKey: process.env.GROQ_API_KEY.trim(),
    model: process.env.GROQ_MODEL?.trim() || 'llama-3.1-8b-instant',
  },

  jwt: {
    secret: process.env.JWT_SECRET.trim(),
    expiresIn: process.env.JWT_EXPIRES_IN?.trim() || '7d',
    issuer: 'resumeai',
  },

  /** CORS allow-list. Supports multiple comma-separated origins for preview deploys. */
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  maxUploadBytes: toInt(process.env.MAX_UPLOAD_MB, 5) * 1024 * 1024,
};
