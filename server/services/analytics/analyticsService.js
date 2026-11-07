/**
 * Analytics Service
 * Centralized business intelligence and funnel metrics calculation:
 * - Candidate Application Funnel (Total, Shortlisted, Screening, Interview, Offer)
 * - Recruiter Pipeline Metrics
 * - ATS Score Distribution
 */

function calculateApplicationFunnel(applications = []) {
  const stats = {
    total: applications.length,
    applied: 0,
    shortlisted: 0,
    screening: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };

  for (const app of applications) {
    const s = (app.status || '').toLowerCase();
    if (s === 'applied') stats.applied++;
    else if (s === 'shortlisted') stats.shortlisted++;
    else if (s === 'screening') stats.screening++;
    else if (s === 'interview') stats.interview++;
    else if (s === 'offer' || s === 'accepted') stats.offer++;
    else if (s === 'rejected') stats.rejected++;
  }

  return stats;
}

function calculateATSScoreDistribution(scores = []) {
  const distribution = {
    exceptional: 0, // 85 - 100
    competitive: 0, // 70 - 84
    moderate: 0,    // 50 - 69
    needsWork: 0,   // < 50
  };

  for (const score of scores) {
    const s = Number(score) || 0;
    if (s >= 85) distribution.exceptional++;
    else if (s >= 70) distribution.competitive++;
    else if (s >= 50) distribution.moderate++;
    else distribution.needsWork++;
  }

  return distribution;
}

module.exports = {
  calculateApplicationFunnel,
  calculateATSScoreDistribution,
};
