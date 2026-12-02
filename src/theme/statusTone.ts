import type { ClaimStatus, PolicyStatus } from '../types';
import { colors } from './index';

/** Visual tones a badge or timeline dot can take. */
export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

export const toneColors: Record<Tone, { fg: string; bg: string }> = {
  success: { fg: colors.success, bg: colors.successSoft },
  warning: { fg: colors.warning, bg: colors.warningSoft },
  danger: { fg: colors.danger, bg: colors.dangerSoft },
  neutral: { fg: colors.neutral, bg: colors.neutralSoft },
  info: { fg: colors.primary, bg: colors.primarySoft },
};

export function policyTone(status: PolicyStatus): Tone {
  switch (status) {
    case 'Active':
      return 'success';
    case 'Expired':
      return 'warning';
    case 'Cancelled':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function claimTone(status: ClaimStatus): Tone {
  switch (status) {
    case 'Submitted':
      return 'info';
    case 'Under review':
      return 'warning';
    case 'Approved':
      return 'success';
    case 'Rejected':
      return 'danger';
    default:
      return 'neutral';
  }
}
