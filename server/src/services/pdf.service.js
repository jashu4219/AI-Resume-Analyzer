import { PDFParse } from 'pdf-parse';

import { AppError } from '../utils/AppError.js';

/**
 * Minimum characters we consider a real resume. Below this the upload is
 * almost always a scanned image PDF with no text layer, which the AI cannot
 * read — better to tell the user than to bill a request that returns nonsense.
 */
const MIN_RESUME_CHARS = 200;

/**
 * Extracts plain text from a PDF buffer.
 *
 * NOTE: pdf-parse v2 is a class-based rewrite — the v1 `pdfParse(buffer)`
 * default export no longer exists. The parser holds pdf.js worker resources,
 * so `destroy()` must run even on failure or the process leaks per upload.
 *
 * @param {Buffer} buffer raw PDF bytes
 * @returns {Promise<{ text: string, pageCount: number }>}
 */
export async function extractTextFromPdf(buffer) {
  let parser;

  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();

    const text = normalizeWhitespace(result.text ?? '');

    if (text.length < MIN_RESUME_CHARS) {
      throw new AppError(
        'We could not read any text from that PDF. If it is a scanned document, please upload a text-based PDF instead.',
        422,
        { code: 'PDF_NO_TEXT_LAYER' },
      );
    }

    return { text, pageCount: result.total ?? 0 };
  } catch (error) {
    if (error instanceof AppError) throw error;

    // pdf.js throws typed errors; map the ones a user can actually act on.
    const name = error?.name ?? '';

    if (name === 'PasswordException') {
      throw new AppError('That PDF is password protected. Please upload an unlocked copy.', 422, {
        code: 'PDF_PASSWORD_PROTECTED',
      });
    }

    if (name === 'InvalidPDFException') {
      throw new AppError('That file is not a valid PDF.', 400, { code: 'PDF_INVALID' });
    }

    throw new AppError('We could not process that PDF. Please try a different file.', 422, {
      code: 'PDF_PARSE_FAILED',
    });
  } finally {
    await parser?.destroy().catch(() => {});
  }
}

/** Collapses the ragged whitespace pdf.js emits, without losing line structure. */
function normalizeWhitespace(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
