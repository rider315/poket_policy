import React from 'react';
import {Pressable, ScrollView, StyleSheet, Text} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  /** Optional trailing count, used by the status filter. */
  count?: number;
}

/**
 * Horizontal single-select chip row.
 *
 * Generic over the value type so the same component drives both the policy
 * status filter and the claim type picker.
 */
export default function ChipSelector<T extends string>({
  options,
  selected,
  onSelect,
  scrollable = true,
}: {
  options: ReadonlyArray<ChipOption<T>>;
  selected: T;
  onSelect: (value: T) => void;
  scrollable?: boolean;
}) {
  const chips = options.map(option => {
    const isSelected = option.value === selected;
    return (
      <Pressable
        key={option.value}
        onPress={() => onSelect(option.value)}
        accessibilityRole="button"
        accessibilityState={{selected: isSelected}}
        style={({pressed}) => [
          styles.chip,
          isSelected && styles.chipSelected,
          pressed && styles.chipPressed,
        ]}>
        <Text style={[styles.label, isSelected && styles.labelSelected]}>
          {option.count === undefined
            ? option.label
            : `${option.label} (${option.count})`}
        </Text>
      </Pressable>
    );
  });

  if (!scrollable) {
    return <>{chips}</>;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled">
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: {
    opacity: 0.8,
  },
  label: {
    ...typography.label,
    color: colors.textMuted,
  },
  labelSelected: {
    color: colors.white,
  },
});
