import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';
import {policyTone} from '../theme/statusTone';
import type {Policy} from '../types';
import {formatCurrency, formatDate} from '../utils/format';
import Card from './Card';
import StatusBadge from './StatusBadge';

/** One row in the policy list. Tapping it opens the policy detail screen. */
export default function PolicyCard({
  policy,
  onPress,
}: {
  policy: Policy;
  onPress: () => void;
}) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.categoryChip}>
          <Text style={styles.categoryText}>{policy.category}</Text>
        </View>
        <StatusBadge
          label={policy.status}
          tone={policyTone(policy.status)}
          size="sm"
        />
      </View>

      <Text style={styles.title} numberOfLines={1}>
        {policy.title}
      </Text>
      <Text style={styles.policyNumber}>{policy.policyNumber}</Text>

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Text style={styles.footerLabel}>Sum insured</Text>
          <Text style={styles.footerValue}>
            {formatCurrency(policy.sumInsured)}
          </Text>
        </View>
        <View style={[styles.footerItem, styles.footerItemEnd]}>
          <Text style={styles.footerLabel}>Valid till</Text>
          <Text style={styles.footerValue}>{formatDate(policy.endDate)}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  categoryChip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
  },
  categoryText: {
    ...typography.caption,
    color: colors.textMuted,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  policyNumber: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerItem: {
    gap: 2,
  },
  footerItemEnd: {
    alignItems: 'flex-end',
  },
  footerLabel: {
    ...typography.caption,
    color: colors.textSubtle,
  },
  footerValue: {
    ...typography.bodyStrong,
    color: colors.text,
    fontSize: 14,
  },
});
