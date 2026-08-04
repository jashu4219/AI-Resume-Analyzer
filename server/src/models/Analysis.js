import mongoose from 'mongoose';

/**
 * One AI analysis of one resume against one job description.
 *
 * ARCHITECTURE NOTE — this schema stores the AI result as *structured columns*
 * (atsScore, missingSkills[], strengths[]) rather than as one opaque `analysis`
 * blob. That single choice is what makes the Phase 2 roadmap cheap:
 *
 *   - ATS score cards / charts  -> read `atsScore`, no client-side parsing
 *   - Search & filters          -> indexed queries instead of full scans
 *   - Sorting by score          -> `atsScore` index
 *   - Analytics dashboard       -> aggregation pipelines over real numbers
 *
 * Storing a blob would force every one of those features to re-parse free text
 * on the client, and would make server-side filtering impossible.
 *
 * `userId` is nullable today and indexed. Authentication (Phase 2) then becomes
 * a scoping change on existing queries rather than a schema migration over
 * production data.
 */
const analysisSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },

    resumeName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 260,
    },

    jobTitle: {
      type: String,
      trim: true,
      default: '',
      maxlength: 200,
    },

    jobDescription: {
      type: String,
      required: true,
      maxlength: 20_000,
    },

    /**
     * Full extracted resume text. Excluded from query results by default
     * (`select: false`) — it is large, it is only needed for re-analysis, and
     * shipping it to a dashboard list view would waste bandwidth on every load.
     */
    resumeText: {
      type: String,
      select: false,
    },

    atsScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      index: true,
    },

    summary: {
      type: String,
      default: '',
      maxlength: 2_000,
    },

    matchedSkills: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    improvements: { type: [String], default: [] },

    /** Provenance — which model produced this, and how expensive it was. */
    meta: {
      model: { type: String, default: '' },
      tokensUsed: { type: Number, default: 0 },
      processingMs: { type: Number, default: 0 },
      pageCount: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

/** Dashboard default view: newest first, optionally scoped to a user. */
analysisSchema.index({ userId: 1, createdAt: -1 });

/** Score-banding filters ("show me everything under 60"). */
analysisSchema.index({ userId: 1, atsScore: -1 });

export const Analysis = mongoose.model('Analysis', analysisSchema);
