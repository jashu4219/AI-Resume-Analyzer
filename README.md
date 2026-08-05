# ResumeAI

AI-powered resume analysis. Upload a PDF resume, paste a job description, and get an ATS match
score, missing skills, strengths and concrete rewrites — saved to a searchable history.

## Stack

| Layer    | Technology                                              |
| -------- | ------------------------------------------------------- |
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4         |
| Backend  | Node.js, Express 5, Multer 2, pdf-parse 2                |
| AI       | Groq SDK — Llama 3.1 8B Instant (JSON mode)              |
| Database | MongoDB Atlas, Mongoose 9                                |

## Getting started

### 1. Server

```bash
cd server && npm install && cp .env.example .env
```

Fill in `.env`:

- `MONGODB_URI` — your MongoDB Atlas connection string
- `GROQ_API_KEY` — from https://console.groq.com/keys

The server refuses to boot without both, by design: a missing key should fail at startup, not on a
user's first upload.

```bash
npm run dev
```

> **Port 5001, not 5000.** macOS AirPlay Receiver binds port 5000 and answers with a silent
> `403 AirTunes`, which looks exactly like a broken API. Either keep 5001 or disable AirPlay
> Receiver under System Settings → General → AirDrop & Handoff.

### 2. Client

```bash
cd client && npm install && npm run dev
```

Open http://localhost:5173. In development Vite proxies `/api` to the server, so there is no CORS
setup and no API base URL to configure. For production, set `VITE_API_URL` to the deployed API
origin.

## API

| Method   | Route                | Auth     | Purpose                                                   |
| -------- | -------------------- | -------- | --------------------------------------------------------- |
| `GET`    | `/api/health`        | —        | Liveness probe                                             |
| `POST`   | `/api/auth/register` | —        | `name`, `email`, `password` → user + access token          |
| `POST`   | `/api/auth/login`    | —        | `email`, `password` → user + access token                  |
| `GET`    | `/api/auth/me`       | required | Current user                                               |
| `POST`   | `/api/analyze`       | optional | multipart: `resume` (PDF), `jobDescription`, `jobTitle?`   |
| `GET`    | `/api/history`       | optional | `search`, `sort`, `minScore`, `maxScore`, `page`, `limit`  |
| `GET`    | `/api/history/stats` | optional | Aggregate totals for the dashboard                         |
| `GET`    | `/api/history/:id`   | optional | One analysis                                               |
| `DELETE` | `/api/history/:id`   | optional | Remove an analysis                                         |

Every response uses one envelope: `{ success, data }` or `{ success: false, error: { message, code } }`.

Authenticate by sending `Authorization: Bearer <token>`.

**Auth = optional** means the route serves both signed-in and anonymous callers. With a token,
records are stamped with the user id and every read is scoped to that user. Without one, the caller
uses the shared anonymous (`userId: null`) pool. A token that is present but invalid or expired is
always rejected — it is never silently downgraded to anonymous.

> **Before production:** anonymous analyses share one bucket, so any anonymous visitor can read and
> delete any other anonymous visitor's records. Swap `optionalAuth` for `requireAuth` on the five
> analysis routes in `server/src/routes/index.js` once the client sends tokens.

## Architecture notes

**Client authentication.** `AuthProvider` holds the session; the token persists in localStorage and
the user object is always re-fetched from `/auth/me` rather than cached, so a stale name or a
deleted account cannot linger in the UI. An axios request interceptor attaches the bearer token and
a response interceptor tears the session down on a 401 from anywhere except the login and register
endpoints. `ProtectedRoute` guards `/dashboard` and waits for the stored token to be validated
before deciding, which is what stops a hard refresh from bouncing a valid session to `/login`.

Route guards are a UX control, not a security boundary — the API authorizes every request
independently of what the client chooses to render.

**Structured analysis storage.** `Analysis` persists `atsScore`, `matchedSkills[]`,
`missingSkills[]`, `strengths[]` and `improvements[]` as real fields rather than one opaque blob.
Score filtering, sorting, and the stats aggregation are therefore indexed database queries instead
of client-side text parsing — which is what keeps the dashboard viable past a few hundred records.

**Server-side filtering and pagination.** `/api/history` filters, sorts and paginates in MongoDB.
Fetching every document and filtering in the browser works at 20 records and collapses at 2,000.

**AI output normalization.** `ai.service.js` coerces and clamps the model's JSON before it reaches
Mongoose. Models drift; without this layer a schema violation becomes a 500 on save, or silently
persists a malformed document that breaks every later read.

**In-memory uploads.** Multer uses memory storage and the PDF is parsed immediately — only extracted
text is persisted. No temp files to clean up, and it works on ephemeral filesystems (Render, Vercel,
Fly).

**`userId` from day one.** `Analysis.userId` is nullable and indexed. Adding authentication becomes
a query-scoping change rather than a migration over production data.

## Roadmap

Phase 2 remaining: authentication and user accounts, PDF export of a report, deployment.
Then: resume rewriter, cover-letter generator, interview coach, job matching.
