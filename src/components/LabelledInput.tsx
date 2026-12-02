import React from 'react';
import {StyleSheet, Text, TextInput, View} from 'react-native';
import type {TextInputProps} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';

/**
 * A form field with a label, optional helper text and an error message.
 * All the extra `TextInput` props are passed straight through.
 */
export default function LabelledInput({
  label,
  error,
  helper,
  style,
  ...inputProps
}: TextInputProps & {
  label: string;
  error?: string | null;
  helper?: string;
}) {
  const hasError = Boolean(error);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textSubtle}
        style={[
          styles.input,
          inputProps.multiline && styles.multiline,
          hasError && styles.inputError,
          style,
        ]}
        accessibilityLabel={label}
        {...inputProps}
      />
      {hasError ? (
        <Text style={styles.error}>{error}</Text>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
    color: colors.text,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 48,
    ...typography.body,
    color: colors.text,
  },
  multiline: {
    minHeight: 112,
    textAlignVertical: 'top',
    paddingTop: spacing.md,
  },
  inputError: {
    borderColor: colors.danger,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
  helper: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
