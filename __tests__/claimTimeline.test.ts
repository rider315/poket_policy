import {SEED_CLAIMS} from '../src/api/mockData';
import type {Claim} from '../src/types';
import {buildTimelineSteps, isClaimClosed} from '../src/utils/claimTimeline';

/**
 * The timeline is the one piece of real logic in the app, so it gets tests.
 * Everything else is presentation.
 */

const claimWith = (overrides: Partial<Claim>): Claim => ({
  ...SEED_CLAIMS[0],
  ...overrides,
});

describe('buildTimelineSteps', () => {
  it('always returns the three stages in order', () => {
    const steps = buildTimelineSteps(SEED_CLAIMS[0]);
    expect(steps.map(step => step.key)).toEqual([
      'submitted',
      'review',
      'decision',
    ]);
  });

  it('marks a freshly submitted claim as current with the rest pending', () => {
    const claim = claimWith({
      status: 'Submitted',
      timeline: [{status: 'Submitted', at: '2026-12-01T10:00:00.000Z'}],
    });

    expect(buildTimelineSteps(claim).map(step => step.state)).toEqual([
      'current',
      'pending',
      'pending',
    ]);
  });

  it('moves the current marker along once the claim is under review', () => {
    const claim = claimWith({
      status: 'Under review',
      timeline: [
        {status: 'Submitted', at: '2026-12-01T10:00:00.000Z'},
        {status: 'Under review', at: '2026-12-02T10:00:00.000Z'},
      ],
    });

    expect(buildTimelineSteps(claim).map(step => step.state)).toEqual([
      'done',
      'current',
      'pending',
    ]);
  });

  it('labels the last stage Approved once a claim is approved', () => {
    const approved = SEED_CLAIMS.find(claim => claim.status === 'Approved');
    const steps = buildTimelineSteps(approved as Claim);

    expect(steps[2].label).toBe('Approved');
    expect(steps[2].state).toBe('done');
  });

  it('labels the last stage Rejected and flags the rejected state', () => {
    const rejected = SEED_CLAIMS.find(claim => claim.status === 'Rejected');
    const steps = buildTimelineSteps(rejected as Claim);

    expect(steps[2].label).toBe('Rejected');
    expect(steps[2].state).toBe('rejected');
  });

  it('keeps the decision label neutral while no decision exists', () => {
    const claim = claimWith({
      status: 'Submitted',
      timeline: [{status: 'Submitted', at: '2026-12-01T10:00:00.000Z'}],
    });

    expect(buildTimelineSteps(claim)[2].label).toBe('Approved or Rejected');
  });
});

describe('isClaimClosed', () => {
  it('treats only a decision as closed', () => {
    expect(isClaimClosed('Submitted')).toBe(false);
    expect(isClaimClosed('Under review')).toBe(false);
    expect(isClaimClosed('Approved')).toBe(true);
    expect(isClaimClosed('Rejected')).toBe(true);
  });
});
