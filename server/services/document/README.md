# document

## Purpose
The `document` directory provides multi-format document parsing and text extraction capabilities, enabling the platform to ingest PDF, DOCX, and plain text files uploaded by users.

## Contents
- `documentExtractor.js`: Unified extraction engine utilizing `pdf-parse`, `mammoth` (for DOCX), and Tesseract OCR (for scanned image/document fallbacks) to produce clean, UTF-8 normalized text streams.

## How It Works
When Multer saves an uploaded file to disk, `documentExtractor.extractText(filePath, mimeType)` inspects the MIME type and file extension. It routes PDF files through `pdf-parse`, Word documents through `mammoth.extractRawText()`, and plain text directly. If an empty or image-only PDF is detected, Tesseract OCR can be invoked to extract embedded text.

## Important Notes
- Extraction routines handle malformed headers, UTF-8 BOM markers, and unusual linebreaks gracefully.
- File streams are closed immediately after extraction to prevent file lock issues on Windows systems.
