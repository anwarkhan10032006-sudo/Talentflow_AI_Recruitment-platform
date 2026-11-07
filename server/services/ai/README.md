# ai

## Purpose
The `ai` directory houses AI service integrations powered by Google Gemini and local semantic classifier engines for resume information extraction, skill classification, and candidate evaluation.

## Contents
- `geminiResumeService.js`: Integration with Google Gemini API for deep parsing of unstructured resume text into JSON objects containing candidate contact details, work experiences, education history, and technical competencies.
- `semanticClassifier.js`: Rule-based and embedding-assisted keyword classifier grouping skills into standardized taxonomies (Languages, Frameworks, Cloud, Databases, Tools).
- `index.js`: Re-exports AI service functions for clean imports.

## How It Works
When a candidate or employee uploads a resume, raw text extracted from the document is forwarded to `geminiResumeService.parseResumeWithGemini()`. If `GEMINI_API_KEY` is present, Gemini analyzes the document structure and returns strongly typed candidate details. If the API key is unavailable or the request times out, `semanticClassifier.js` executes local heuristic extraction as a reliable fallback.

## Important Notes
- Extraction never blocks user uploads; fallbacks ensure that basic profile creation succeeds even in offline environments.
- Extracted skills are classified into standardized buckets to feed the employee skill radar and ATS scoring engines.
