# scripts

## Purpose
The `scripts` directory centralizes administrative utilities, database backup tools, test verification runners, and database maintenance scripts used to manage and audit the Talentflow platform.

## Contents
- `backup_database.js`: Bit-for-bit JSON dump utility exporting all 18 MongoDB collections to `server/backup/talentflow_backup_<timestamp>/`.
- `clean_dummy_data.js`: Targeted cleanup script that removes orphan automated test accounts without affecting genuine user records.
- `preview_dummy_cleanup.js`: Dry-run preview script inspecting database accounts before running data cleanups.
- `test_auth_phase5.js`: 10-point comprehensive authentication test suite covering login, registration, duplicate checks, session persistence, and role switching.
- `verify_candidate_profile.js`: Candidate profile and resume association audit script.
- `verify_recruiter_complete.js` & `verify_recruiter_final_audit.js`: Recruiter pipeline and dossier verification scripts.
- `test_part7_employee_portal.js`: Employee portal feature and organization isolation verification runner.
- Document and semantic test utilities (`generate_pdfs.py`, `generate_test_documents.js`, etc.).

## How It Works
Scripts are standalone Node.js programs executed from the command line (e.g. `node server/scripts/backup_database.js`). They connect directly to the active MongoDB instance via Mongoose, perform the requested operation, log verification output to the console, and gracefully terminate with appropriate exit codes.

## Important Notes
- Scripts that perform database modifications MUST be run with care and never wipe user accounts.
- The `npm test` script in `server/package.json` maps to `node scripts/test_auth_phase5.js`.
