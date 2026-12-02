import {SEED_CLAIMS} from '../src/api/mockData';
import type {Claim} from '../src/types';
import {mergeClaims} from '../src/utils/mergeClaims';

/**
 * Regression cover for a bug where pulling to refresh the claims list replaced
 * it with the API response, silently discarding a claim the customer had just
 * raised.
 */

const localClaim: Claim = {
  ...SEED_CLAIMS[0],
  id: 'clm-10060',
  claimNumber: 'CLM-10060',
  status: 'Submitted',
  timeline: [{status: 'Submitted', at: '2026-12-02T12:00:00.000Z'}],
};

describe('mergeClaims', () => {
  it('keeps a claim raised on this device when the API does not know it', () => {
    const merged = mergeClaims([localClaim, ...SEED_CLAIMS], SEED_CLAIMS);

    expect(merged).toHaveLength(SEED_CLAIMS.length + 1);
    expect(merged.map(claim => claim.id)).toContain('clm-10060');
  });

  it('puts locally raised claims first, so the newest is at the top', () => {
    const merged = mergeClaims([localClaim, ...SEED_CLAIMS], SEED_CLAIMS);

    expect(merged[0].id).toBe('clm-10060');
  });

  it('prefers the API copy of a claim both sides know about', () => {
    const staleLocal: Claim = {...SEED_CLAIMS[0], status: 'Submitted'};
    const merged = mergeClaims([staleLocal], SEED_CLAIMS);

    expect(merged).toHaveLength(SEED_CLAIMS.length);
    expect(merged.find(claim => claim.id === SEED_CLAIMS[0].id)?.status).toBe(
      SEED_CLAIMS[0].status,
    );
  });

  it('returns the API list unchanged on the very first load', () => {
    expect(mergeClaims([], SEED_CLAIMS)).toEqual(SEED_CLAIMS);
  });

  it('does not lose a local claim across repeated refreshes', () => {
    let claims = mergeClaims([localClaim, ...SEED_CLAIMS], SEED_CLAIMS);
    claims = mergeClaims(claims, SEED_CLAIMS);
    claims = mergeClaims(claims, SEED_CLAIMS);

    expect(claims.filter(claim => claim.id === 'clm-10060')).toHaveLength(1);
    expect(claims).toHaveLength(SEED_CLAIMS.length + 1);
  });
});
