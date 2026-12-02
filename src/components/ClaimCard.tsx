import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, spacing, typography} from '../theme';
import {claimTone} from '../theme/statusTone';
import type {Claim} from '../types';
import {formatDate} from '../utils/format';
import Card from './Card';
import ClaimTimeline from './ClaimTimeline';
import StatusBadge from './StatusBadge';

/**
 * One row in the claims list: the claim header plus the compact status
 * timeline, so the stage is readable without opening the claim.
 */
export default function ClaimCard({
  claim,
  onPress,
}: {
  claim: Claim;
  onPress: () => void;
}) {
  const documentCount = claim.documents.length;

  return (
    <Card onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.claimType} numberOfLines={1}>
            {claim.claimType}
          </Text>
          <Text style={styles.claimNumber}>
            {`${claim.claimNumber} · ${claim.policyNumber}`}
          </Text>
        </View>
        <StatusBadge
          label={claim.status}
          tone={claimTone(claim.status)}
          size="sm"
        />
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>
          {`Incident ${formatDate(claim.incidentDate)}`}
        </Text>
        <Text style={styles.meta}>
          {documentCount === 1 ? '1 document' : `${documentCount} documents`}
        </Text>
      </View>

      <View style={styles.timeline}>
        <ClaimTimeline claim={claim} variant="compact" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  claimType: {
    ...typography.heading,
    color: colors.text,
  },
  claimNumber: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 0.3,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  meta: {
    ...typography.caption,
    color: colors.textSubtle,
  },
  timeline: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
