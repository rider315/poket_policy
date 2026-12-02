import type {Claim} from '../types';

/**
 * Combines the claims the API returned with the ones raised on this device.
 *
 * A claim submitted during the session exists only in memory, so a refresh
 * must not replace the list with whatever the API hands back: that would throw
 * the new claim away the moment the customer pulled to refresh.
 *
 * Anything the API also knows about is taken from the API, since that copy is
 * the newer one. Locally raised claims are kept and stay at the top, which is
 * where the newest claim belongs.
 */
export function mergeClaims(current: Claim[], fetched: Claim[]): Claim[] {
  const fetchedIds = new Set(fetched.map(claim => claim.id));
  const raisedThisSession = current.filter(claim => !fetchedIds.has(claim.id));
  return [...raisedThisSession, ...fetched];
}
