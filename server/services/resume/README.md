# resume

## Purpose
The `resume` directory orchestrates the resume processing pipeline, coordinating file extraction, AI data parsing, profile population, and search indexing.

## Contents
- `resumeExtractor.js`: High-level orchestrator that takes an uploaded file path, extracts text via `documentExtractor`, forwards text to `geminiResumeService`, formats the output into standard schema fields, and writes to `models/Resume.js`.
- `index.js`: Barrel export file for the resume module.

## How It Works
`resumeController.uploadResume` delegates processing to `resumeExtractor.processResumeFile(userId, filePath, mimeType)`. The orchestrator handles end-to-end execution: reading the file, parsing raw text, calling AI extraction, and saving the resulting document in MongoDB.

## Important Notes
- Errors in AI parsing do not crash the request; fallback heuristic extraction ensures the candidate's upload record is preserved.
- Old resume versions are archived or superseded cleanly to maintain user resume history.
