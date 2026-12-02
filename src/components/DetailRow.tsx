import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, spacing, typography} from '../theme';

/** Label on the left, value on the right. Used by the detail screens. */
export default function DetailRow({
  label,
  value,
  emphasis = false,
  divider = true,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
  divider?: boolean;
}) {
  return (
    <View style={[styles.row, divider && styles.divider]}>
      <Text style={styles.label}>{label}</Text>
      <Text
        style={[styles.value, emphasis && styles.valueEmphasis]}
        numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  label: {
    ...typography.body,
    color: colors.textMuted,
    flexShrink: 0,
  },
  value: {
    ...typography.bodyStrong,
    color: colors.text,
    flex: 1,
    textAlign: 'right',
  },
  valueEmphasis: {
    ...typography.heading,
    color: colors.text,
  },
});
