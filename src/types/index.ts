/**
 * Shared domain types for PolicyPocket.
 *
 * The literal arrays are the single source of truth: the matching union types
 * are derived from them so the UI can map over the arrays (filter chips, claim
 * type pickers) without the list and the type drifting apart.
 */

export const POLICY_STATUSES = ['Active', 'Expired', 'Cancelled'] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

export const POLICY_CATEGORIES = [
  'Health',
  'Motor',
  'Travel',
  'Life',
  'Home',
] as const;
export type PolicyCategory = (typeof POLICY_CATEGORIES)[number];

export interface Policy {
  id: string;
  policyNumber: string;
  title: string;
  category: PolicyCategory;
  status: PolicyStatus;
  insurer: string;
  holderName: string;
  /** Maximum amount the insurer will pay out, in INR. */
  sumInsured: number;
  /** Yearly premium, in INR. */
  premium: number;
  /** ISO date, `YYYY-MM-DD`. */
  startDate: string;
  /** ISO date, `YYYY-MM-DD`. */
  endDate: string;
  nominee: string;
  coverages: string[];
}

export const CLAIM_TYPES = [
  'Accident',
  'Hospitalisation',
  'Theft',
  'Trip cancellation',
  'Other',
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

/**
 * A claim always starts at `Submitted`, moves to `Under review`, and ends at
 * either `Approved` or `Rejected`.
 */
export const CLAIM_STATUSES = [
  'Submitted',
  'Under review',
  'Approved',
  'Rejected',
] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

/** A file the customer attached to a claim, as returned by the picker. */
export interface ClaimDocument {
  id: string;
  name: string;
  /** `content://` or `file://` URI. Empty for the seeded demo claims. */
  uri: string;
  /** Size in bytes. `null` when the picker could not report it. */
  size: number | null;
  /** MIME type, e.g. `image/jpeg` or `application/pdf`. */
  mimeType: string;
}

/** One stamped event in a claim's history. */
export interface ClaimEvent {
  status: ClaimStatus;
  /** Full ISO timestamp. */
  at: string;
  note?: string;
}

export interface Claim {
  id: string;
  claimNumber: string;
  policyId: string;
  policyNumber: string;
  claimType: ClaimType;
  /** ISO date, `YYYY-MM-DD`. */
  incidentDate: string;
  description: string;
  documents: ClaimDocument[];
  status: ClaimStatus;
  timeline: ClaimEvent[];
  createdAt: string;
}

/** What the "Raise claim" form collects, before the API assigns an identity. */
export interface ClaimDraft {
  policyId: string;
  policyNumber: string;
  claimType: ClaimType;
  incidentDate: string;
  description: string;
  documents: ClaimDocument[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  memberSince: string;
}
