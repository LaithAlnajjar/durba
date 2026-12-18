const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export interface CsrfCheckInput {
  method: string;
  secFetchSite?: string;
  origin?: string;
  expectedOrigins: readonly string[];
}

export type CsrfDecision = { allowed: true } | { allowed: false; reason: string };

/**
 * Blocks cross-site mutating requests from browsers using Fetch Metadata and Origin checks.
 * Non-browser clients that omit both headers are allowed through.
 */
export function checkCsrf(input: CsrfCheckInput): CsrfDecision {
  if (!MUTATING_METHODS.has(input.method.toUpperCase())) {
    return { allowed: true };
  }

  const fetchSite = input.secFetchSite?.trim().toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return { allowed: false, reason: 'Cross-site request blocked' };
  }

  const origin = input.origin?.trim();
  if (origin && !input.expectedOrigins.includes(origin)) {
    return { allowed: false, reason: 'Origin mismatch' };
  }

  return { allowed: true };
}
