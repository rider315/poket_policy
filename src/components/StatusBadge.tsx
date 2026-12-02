import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {radius, spacing, typography} from '../theme';
import {toneColors} from '../theme/statusTone';
import type {Tone} from '../theme/statusTone';

/**
 * Coloured pill for a policy or claim status. The caller decides the tone via
 * `policyTone()` / `claimTone()`, so this component stays purely presentational.
 */
export default function StatusBadge({
  label,
  tone,
  size = 'md',
}: {
  label: string;
  tone: Tone;
  size?: 'md' | 'sm';
}) {
  const {fg, bg} = toneColors[tone];

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' && styles.badgeSm,
        {backgroundColor: bg},
      ]}>
      <View style={[styles.dot, {backgroundColor: fg}]} />
      <Text style={[styles.label, size === 'sm' && styles.labelSm, {color: fg}]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingVertical: 5,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  badgeSm: {
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    ...typography.caption,
  },
  labelSm: {
    fontSize: 11,
  },
});
