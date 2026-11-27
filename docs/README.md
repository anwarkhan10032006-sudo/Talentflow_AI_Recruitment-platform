# docs

## Purpose
The `docs` directory centralizes technical reference guides, architecture blueprints, platform specifications, and production deployment documentation for the Talentflow platform.

## Contents
- `architecture/` ([`docs/architecture/README.md`](architecture/README.md)): Comprehensive technical design specification covering overall system architecture, frontend and backend layers, authentication flows, Mongoose model relationships, Gemini AI ingestion, the 7-criteria ATS engine, and real-time Socket.IO room security.
- `deployment/` ([`docs/deployment/README.md`](deployment/README.md)): Provider-neutral production operations guide covering decoupled vs. monolithic deployment topologies, environment variables, MongoDB Atlas setup, persistent upload volumes, and production troubleshooting.
- `candidate.md` ([`docs/candidate.md`](candidate.md)): Deep functional specification and data-contract reference for the Candidate Portal.

## How It Works
Developers, DevOps engineers, and technical evaluators use these documents alongside root-level `README.md` and `PROJECT_SPECIFICATION.md` to review data lifecycles, configure cloud infrastructure, and inspect module contracts.

## Important Notes
- Runtime application source code does not import files from `docs/`.
- Keep environment variable lists and architectural diagrams synchronized with codebase updates.
