const pdf = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Detect actual file format using magic bytes and file extension
 */
function detectFileFormat(buffer, originalFileName = '') {
  const ext = (originalFileName.split('.').pop() || '').toLowerCase();

  // Check magic bytes
  if (buffer.length >= 4) {
    // %PDF-
    if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
      return 'pdf';
    }
    // PK\x03\x04 (ZIP container for DOCX)
    if (buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
      if (ext === 'docx' || ext === 'doc') return 'docx';
      return 'docx';
    }
  }

  // Fallback to extension check
  if (ext === 'pdf') return 'pdf';
  if (ext === 'docx' || ext === 'doc') return 'docx';
  return 'txt';
}

/**
 * Normalize extracted text while preserving document structure,
 * headings, bullet points, and section boundaries.
 */
function normalizeDocumentText(text) {
  if (!text) return '';

  return (
    text
      // Normalize Unicode line breaks
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Normalize dashes and hyphens (em-dash, en-dash, horizontal bar)
      .replace(/[\u2014\u2015]/g, ' — ') // Em dash
      .replace(/[\u2012\u2013]/g, ' – ') // En dash
      // Normalize smart quotes
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      // Normalize bullet points to standard bullet character
      .replace(/[\u2022\u2023\u25E6\u2043\u2219\u25AA\u25AB\u25CF]/g, '•')
      // Clean non-breaking spaces and tabs
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
      .replace(/\t/g, '  ')
      // Remove trailing whitespace on each line
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/, ''))
      .join('\n')
      // Collapse 3 or more consecutive blank lines into 2
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

/**
 * Extract text from PDF buffer preserving multi-page order and layout
 */
async function extractFromPdf(buffer) {
  const pageTexts = [];

  // Custom page renderer to capture page boundaries and spacing
  const renderOptions = {
    pagerender: async function (pageData) {
      try {
        const textContent = await pageData.getTextContent({
          normalizeWhitespace: false,
          disableCombineTextItems: false,
        });

        let lastY = null;
        let pageText = '';

        for (const item of textContent.items) {
          if (lastY === null || Math.abs(item.transform[5] - lastY) > 5) {
            // New line or vertical separation
            if (pageText.length > 0 && !pageText.endsWith('\n')) {
              pageText += '\n';
            }
          } else if (pageText.length > 0 && !pageText.endsWith(' ') && !pageText.endsWith('\n')) {
            pageText += ' ';
          }
          pageText += item.str;
          lastY = item.transform[5];
        }

        pageTexts.push(pageText);
        return pageText;
      } catch (renderErr) {
        // Fallback default text extraction for this page
        return '';
      }
    },
  };

  const parsed = await pdf(buffer, renderOptions);
  const numPages = parsed.numpages || pageTexts.length || 1;
  const rawText = parsed.text || pageTexts.join('\n\n--- Page Break ---\n\n');
  const normalized = normalizeDocumentText(rawText);

  // Check if PDF is image-based/scanned (very few characters relative to page count)
  const isScanned = numPages > 0 && normalized.replace(/\s/g, '').length < 60 * numPages;

  return {
    text: normalized,
    pageCount: numPages,
    isScanned,
    info: parsed.info || {},
  };
}

/**
 * Extract text from DOCX buffer preserving headings, tables and lists
 */
async function extractFromDocx(buffer) {
  let text = '';
  try {
    // Attempt markdown conversion first (preserves headings, bullet points, tables)
    const mdResult = await mammoth.convertToMarkdown({ buffer });
    if (mdResult.value && mdResult.value.trim().length > 30) {
      text = mdResult.value;
    }
  } catch (mdErr) {
    // Fall back to raw text extraction
  }

  if (!text || text.trim().length < 30) {
    const rawResult = await mammoth.extractRawText({ buffer });
    text = rawResult.value || '';
  }

  const normalized = normalizeDocumentText(text);

  return {
    text: normalized,
    pageCount: Math.max(1, Math.ceil(normalized.length / 2500)), // estimated pages
    isScanned: false,
    info: {},
  };
}

/**
 * Extract text from plain text buffer
 */
function extractFromPlainText(buffer) {
  const raw = buffer.toString('utf-8');
  const normalized = normalizeDocumentText(raw);
  return {
    text: normalized,
    pageCount: Math.max(1, Math.ceil(normalized.length / 2500)),
    isScanned: false,
    info: {},
  };
}

/**
 * Master Extraction Function
 * Detects format, extracts content, validates structure, and returns diagnostics
 */
async function extractDocumentContent(buffer, originalFileName = '', mimeType = '') {
  const format = detectFileFormat(buffer, originalFileName);
  let extractionResult;
  let extractionMethod = 'unknown';

  if (format === 'pdf') {
    extractionMethod = 'pdf-parse-structural';
    extractionResult = await extractFromPdf(buffer);
  } else if (format === 'docx') {
    extractionMethod = 'mammoth-markdown';
    extractionResult = await extractFromDocx(buffer);
  } else {
    extractionMethod = 'plain-text-parser';
    extractionResult = extractFromPlainText(buffer);
  }

  const text = extractionResult.text || '';
  const charCount = text.length;
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const pageCount = extractionResult.pageCount || 1;
  const isScanned = !!extractionResult.isScanned;

  // Validation
  const validationPassed = charCount >= 30 && !isScanned;
  const validationWarnings = [];

  if (charCount < 30) {
    validationWarnings.push('Extracted text is empty or suspiciously short (< 30 characters).');
  }
  if (isScanned) {
    validationWarnings.push('PDF appears to contain scanned images with minimal selectable text. Multimodal OCR analysis will be applied.');
  }

  return {
    success: charCount >= 20,
    format,
    originalFileName,
    fileSize: buffer.length,
    rawText: text,
    pageCount,
    characterCount: charCount,
    wordCount,
    isScanned,
    ocrApplied: false,
    extractionMethod,
    validationPassed,
    validationWarnings,
    base64Data: buffer.toString('base64'),
    info: extractionResult.info || {},
  };
}

module.exports = {
  detectFileFormat,
  normalizeDocumentText,
  extractDocumentContent,
};
