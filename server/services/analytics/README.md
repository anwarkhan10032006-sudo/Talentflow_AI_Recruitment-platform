# analytics

## Purpose
The `analytics` directory provides analytical computation services that aggregate platform-wide data, generating KPIs for recruiter dashboards, candidate conversion rates, and employee development metrics.

## Contents
- `analyticsService.js`: Statistical calculation routines for funnel drop-off, time-to-hire, offer acceptance ratios, and department-level goal completion rates.
- `index.js`: Barrel export file for the analytics module.

## How It Works
Controllers query `analyticsService` when rendering reporting pages (such as `ReportsPage.jsx` in the Recruiter Console). The service executes optimized MongoDB aggregation pipelines across `Application`, `Job`, and `User` collections, returning structured metric summaries and time-series arrays.

## Important Notes
- Heavy queries utilize aggregation pipelines rather than loading thousands of unindexed documents into Node.js memory.
- Analytics are filtered by `organizationId` to guarantee tenant isolation.
