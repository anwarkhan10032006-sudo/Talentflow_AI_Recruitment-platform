# matching

## Purpose
The `matching` directory contains the algorithmic matching engine that evaluates candidate resumes against job requisitions, calculating overall fit scores, skill overlaps, and identifying missing requirements.

## Contents
- `matchingEngine.js`: Algorithmic engine computing weighted relevance scores between candidate skill profiles and job requirement criteria (skills, years of experience, education).
- `index.js`: Re-export interface for matching utilities.

## How It Works
`matchingEngine.calculateMatch(resume, job)` cross-references required skills with the candidate's verified skill list. It assigns weighted percentages (e.g. 60% required skills, 20% preferred skills, 20% experience depth) and outputs a composite percentage score (0–100%) alongside lists of matched skills and missing critical competencies.

## Important Notes
- Match calculations normalize skill names (e.g. `React.js` and `React` map to the same canonical key).
- Scores update dynamically when candidates edit their profile or upload a refreshed resume.
