import React from 'react';
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';

/**
 * Controlled search input with a clear button.
 * Styled as a plain text field so it needs no icon library.
 */
export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search',
}: {
  value: string;
  onChangeText: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.icon}>
        <View style={styles.iconLens} />
        <View style={styles.iconHandle} />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        style={styles.input}
        autoCapitalize="characters"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Clear search">
          <Text style={styles.clear}>{'✕'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 46,
    gap: spacing.sm,
  },
  // The magnifier is drawn from two views rather than a glyph, so it looks
  // the same on every device font.
  icon: {
    width: 18,
    height: 18,
  },
  iconLens: {
    position: 'absolute',
    top: 1,
    left: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.6,
    borderColor: colors.textSubtle,
  },
  iconHandle: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 7,
    height: 1.8,
    borderRadius: 1,
    backgroundColor: colors.textSubtle,
    transform: [{rotate: '45deg'}],
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    padding: 0,
  },
  clear: {
    fontSize: 14,
    color: colors.textMuted,
    paddingHorizontal: spacing.xs,
  },
});
