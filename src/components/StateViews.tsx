import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';
import AppButton from './AppButton';

/**
 * The three placeholder views every list screen needs: busy, failed and empty.
 * Grouped in one file because they share the same centred layout.
 */

export function LoadingState({message = 'Loading'}: {message?: string}) {
  return (
    <View style={styles.centre}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.centre}>
      <View style={[styles.glyphCircle, styles.glyphDanger]}>
        <Text style={styles.glyphDangerText}>{'!'}</Text>
      </View>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>{message}</Text>
      {onRetry ? (
        <AppButton
          label="Try again"
          onPress={onRetry}
          variant="secondary"
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.centre}>
      <View style={[styles.glyphCircle, styles.glyphNeutral]}>
        <Text style={styles.glyphNeutralText}>{'—'}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centre: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxxl,
    gap: spacing.sm,
  },
  glyphCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  glyphDanger: {
    backgroundColor: colors.dangerSoft,
  },
  glyphDangerText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.danger,
  },
  glyphNeutral: {
    backgroundColor: colors.neutralSoft,
  },
  glyphNeutralText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.neutral,
  },
  title: {
    ...typography.heading,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.md,
  },
});
