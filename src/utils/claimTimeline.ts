import type {Claim, ClaimStatus} from '../types';

/**
 * A claim moves through three stages: Submitted -> Under review -> a decision
 * that is either Approved or Rejected.
 *
 * The claim itself only stores the events that actually happened. This module
 * turns that history into a fixed list of three steps the timeline component
 * can render, so the component stays free of any status logic.
 */

export type StepState = 'done' | 'current' | 'pending' | 'rejected';

export interface TimelineStep {
  key: 'submitted' | 'review' | 'decision';
  label: string;
  state: StepState;
  /** ISO timestamp, present once the step has been reached. */
  at?: string;
  note?: string;
}

/** `true` once a decision has been recorded, either way. */
export function isClaimClosed(status: ClaimStatus): boolean {
  return status === 'Approved' || status === 'Rejected';
}

export function buildTimelineSteps(claim: Claim): TimelineStep[] {
  const eventFor = (status: ClaimStatus) =>
    claim.timeline.find(event => event.status === status);

  const submitted = eventFor('Submitted');
  const review = eventFor('Under review');
  const approved = eventFor('Approved');
  const rejected = eventFor('Rejected');
  const decision = approved ?? rejected;

  /** Reached steps are `done`, except the one the claim is sitting on. */
  const reachedState = (reached: boolean, status: ClaimStatus): StepState => {
    if (!reached) {
      return 'pending';
    }
    return claim.status === status ? 'current' : 'done';
  };

  let decisionState: StepState = 'pending';
  if (approved) {
    decisionState = 'done';
  } else if (rejected) {
    decisionState = 'rejected';
  }

  let decisionLabel = 'Approved or Rejected';
  if (approved) {
    decisionLabel = 'Approved';
  } else if (rejected) {
    decisionLabel = 'Rejected';
  }

  return [
    {
      key: 'submitted',
      label: 'Submitted',
      state: reachedState(Boolean(submitted), 'Submitted'),
      at: submitted?.at,
      note: submitted?.note,
    },
    {
      key: 'review',
      label: 'Under review',
      state: reachedState(Boolean(review), 'Under review'),
      at: review?.at,
      note: review?.note,
    },
    {
      key: 'decision',
      label: decisionLabel,
      state: decisionState,
      at: decision?.at,
      note: decision?.note,
    },
  ];
}
