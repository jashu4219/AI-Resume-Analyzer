import multer from 'multer';

import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/**
 * Memory storage, deliberately.
 *
 * We parse the PDF immediately and only persist extracted text, so writing the
 * upload to disk would add cleanup work, a temp-file leak risk, and an
 * incompatibility with ephemeral/serverless filesystems (Render, Vercel, Fly).
 * The size cap keeps memory bounded.
 */
const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const isPdf =
    file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf');

  if (!isPdf) {
    cb(new AppError('Only PDF resumes are supported.', 415, { code: 'UNSUPPORTED_FILE_TYPE' }));
    return;
  }

  cb(null, true);
}

export const uploadResume = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxUploadBytes,
    files: 1,
  },
}).single('resume');
