# utils

## Purpose
The `utils` directory provides shared utility functions, data seed scripts for local development environments, and format validation helpers used throughout the backend.

## Contents
- `seedData.js`: Optional development database seeder that populates initial sample job requisitions and company profiles when manually triggered.
- `urlValidator.js`: Regex and URL parsing helpers to validate candidate portfolio links, GitHub repositories, and video conference URLs.

## How It Works
Utility functions are imported by controllers and services as pure helper functions. `seedData.js` exports `seedInitialJobs()`, which is now strictly invoked via the explicit development npm script `npm run seed` in `server/package.json`.

## Important Notes
- Automatic database seeding on server startup has been permanently removed from `app.js` to safeguard live database records and ensure user-created data is never overwritten.
- `seedData.js` checks for existing job titles before inserting to avoid duplicates.
