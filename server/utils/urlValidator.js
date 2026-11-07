/**
 * URL Normalization and Platform Validation Utility
 * Validates, normalizes, and sanitizes URLs for candidate professional links.
 */

/**
 * Normalizes a URL:
 * - Trims whitespace
 * - Rejects unsafe schemes (javascript:, data:, vbscript:)
 * - Prepends https:// if protocol is missing
 * - Validates standard http/https URL structure
 */
function normalizeUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  let trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    throw new Error('Unsafe URL scheme detected. Only HTTP/HTTPS URLs are allowed.');
  }

  // If no scheme provided, default to https://
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Only HTTP and HTTPS URLs are allowed.');
    }
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      throw new Error('URL must contain a valid domain name.');
    }
    return parsed.href;
  } catch (err) {
    throw new Error(err.message || 'Malformed URL format.');
  }
}

/**
 * Validates platform-specific URL requirements
 */
function validatePlatformUrl(platform, rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return '';
  const normalized = normalizeUrl(rawUrl);
  const parsed = new URL(normalized);
  const host = parsed.hostname.toLowerCase();

  switch ((platform || '').toLowerCase()) {
    case 'linkedin':
      if (!host.endsWith('linkedin.com')) {
        throw new Error('LinkedIn link must belong to linkedin.com (e.g., https://linkedin.com/in/username).');
      }
      break;

    case 'github':
      if (!host.endsWith('github.com')) {
        throw new Error('GitHub link must belong to github.com (e.g., https://github.com/username).');
      }
      break;

    case 'leetcode':
      if (!host.endsWith('leetcode.com') && !host.endsWith('leetcode.cn')) {
        throw new Error('LeetCode link must belong to leetcode.com (e.g., https://leetcode.com/u/username).');
      }
      break;

    case 'hackerrank':
      if (!host.endsWith('hackerrank.com')) {
        throw new Error('HackerRank link must belong to hackerrank.com.');
      }
      break;

    case 'codechef':
      if (!host.endsWith('codechef.com')) {
        throw new Error('CodeChef link must belong to codechef.com.');
      }
      break;

    case 'codeforces':
      if (!host.endsWith('codeforces.com')) {
        throw new Error('Codeforces link must belong to codeforces.com.');
      }
      break;

    case 'kaggle':
      if (!host.endsWith('kaggle.com')) {
        throw new Error('Kaggle link must belong to kaggle.com.');
      }
      break;

    case 'behance':
      if (!host.endsWith('behance.net')) {
        throw new Error('Behance link must belong to behance.net.');
      }
      break;

    case 'portfolio':
    case 'website':
    case 'other':
    default:
      // General valid website
      if (!host.includes('.')) {
        throw new Error('Please enter a valid website address.');
      }
      break;
  }

  return normalized;
}

module.exports = {
  normalizeUrl,
  validatePlatformUrl,
};
