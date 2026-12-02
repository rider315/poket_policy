import type {Claim, ClaimDraft, Policy, User} from '../types';
import {DEMO_USER, POLICIES, SEED_CLAIMS} from './mockData';

/**
 * A fake backend.
 *
 * Every function is `async` and waits a few hundred milliseconds, so the
 * screens have to deal with loading and error states exactly as they would
 * against a real API. Replacing this file with `fetch` calls would not require
 * any change in the screens.
 */

/** The only account that can sign in. Shown as a hint on the login screen. */
export const DEMO_CREDENTIALS = {
  email: 'demo@policypocket.in',
  password: 'pocket@123',
} as const;

const DEFAULT_LATENCY_MS = 600;

function respond<T>(value: T, latencyMs = DEFAULT_LATENCY_MS): Promise<T> {
  return new Promise(resolve => {
    setTimeout(() => resolve(value), latencyMs);
  });
}

function fail(message: string, latencyMs = DEFAULT_LATENCY_MS): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => reject(new Error(message)), latencyMs);
  });
}

/** Deep copy so a screen can never mutate the canned data by accident. */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Checks the hardcoded credentials. Comparison is case-insensitive on the
 * email only, the way a real sign-in would behave.
 */
export async function signIn(email: string, password: string): Promise<User> {
  const emailMatches =
    email.trim().toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase();
  const passwordMatches = password === DEMO_CREDENTIALS.password;

  if (!emailMatches || !passwordMatches) {
    return fail('Those details do not match our records. Please try again.');
  }
  return respond(clone(DEMO_USER));
}

export async function fetchPolicies(): Promise<Policy[]> {
  return respond(clone(POLICIES));
}

export async function fetchPolicyById(policyId: string): Promise<Policy> {
  const match = POLICIES.find(policy => policy.id === policyId);
  if (!match) {
    return fail('We could not find that policy.');
  }
  return respond(clone(match), 350);
}

export async function fetchClaims(): Promise<Claim[]> {
  return respond(clone(SEED_CLAIMS));
}

/**
 * Claim numbers come from a counter rather than the list length, so two claims
 * never share a number even after one is removed.
 */
let claimSequence = 10060;

/**
 * Turns a form draft into a stored claim: assigns the identity, sets the
 * starting status and stamps the first timeline event.
 */
export async function createClaim(draft: ClaimDraft): Promise<Claim> {
  const submittedAt = new Date().toISOString();
  const sequence = claimSequence++;

  const claim: Claim = {
    id: `clm-${sequence}`,
    claimNumber: `CLM-${sequence}`,
    policyId: draft.policyId,
    policyNumber: draft.policyNumber,
    claimType: draft.claimType,
    incidentDate: draft.incidentDate,
    description: draft.description.trim(),
    documents: draft.documents,
    status: 'Submitted',
    timeline: [
      {
        status: 'Submitted',
        at: submittedAt,
        note: 'Claim received. Reference number sent to your registered email.',
      },
    ],
    createdAt: submittedAt,
  };

  return respond(claim, 900);
}
