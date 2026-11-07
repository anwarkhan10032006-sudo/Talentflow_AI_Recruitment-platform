# services

## Purpose
The `services` directory contains domain-specific computational logic, background processing pipelines, third-party integrations, and analytical services that operate independently of HTTP request lifecycles.

## Contents
- `ai/`: Gemini AI integration, semantic skill classification, and resume information extraction.
- `analytics/`: Statistical aggregation and KPI computation for recruitment pipelines and employee progress.
- `document/`: File parsing and text extraction engines supporting PDF, DOCX, and raw text formats.
- `matching/`: Candidate-to-job matching algorithms, ATS semantic scoring, and skill gap analysis.
- `notifications/`: Notification dispatch and real-time Socket.IO event broadcasting.
- `resume/`: High-level resume ingestion orchestration and structured data synthesis.

## How It Works
Controllers invoke service methods when complex logic or AI operations are required. For example, upon candidate resume upload, `resumeController` triggers `document/documentExtractor.js` to parse file buffers, forwards the extracted text to `ai/geminiResumeService.js` for structured entity classification, and saves the verified result to MongoDB via `models/Resume.js`.

## Important Notes
- Services remain decoupled from Express `req` and `res` objects, receiving plain inputs and returning Promises or structured objects.
- Third-party API keys (e.g. `GEMINI_API_KEY`) are accessed via `process.env` with safe offline fallbacks if the external service is unreachable.
