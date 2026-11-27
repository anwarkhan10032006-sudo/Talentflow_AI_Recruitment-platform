# matching

## Purpose
The `matching` directory contains the algorithmic matching engine that evaluates candidate resumes against job requisitions, calculating overall fit scores, skill overlaps, and identifying missing requirements.

## Contents
- `matchingEngine.js`: Algorithmic engine computing weighted relevance scores across 7 transparent criteria between candidate profiles and job requirements.
- `index.js`: Re-export interface for matching utilities.

## How It Works
`matchingEngine.calculateMatch(resume, job)` evaluates the candidate's verified skills, academic background, projects, and work history against the job specification. It computes a transparent composite score (0–100%) across 7 criteria:
1. **Required Technical Skills (35%)**: Normalized and alias-mapped matching between candidate skills and job requirements.
2. **Education (15%)**: Degree level, academic branch alignment, and CGPA threshold evaluation.
3. **Projects (15%)**: Demonstrated project experience relevance and portfolio evidence.
4. **Eligibility (15%)**: Compliance with mandatory criteria (eligible branches, minimum CGPA, maximum backlogs).
5. **Experience (10%)**: Years of relevant industry experience compared against job seniority requirements.
6. **Certifications (5%)**: Professional certifications and verified credentials.
7. **Additional / Preferred Skills (5%)**: Nice-to-have technical competencies.

The engine also generates detailed skill gap analyses and actionable recommendations.

## Important Notes
- Match calculations normalize skill names and resolve common aliases (e.g. `React.js`, `React`, `ReactJS` map to canonical `react`).
- Scores are stored immutably in `Application.criteriaScores` and `Application.matchScore` at the time of application submission, and are calculated in real time when browsing jobs.
