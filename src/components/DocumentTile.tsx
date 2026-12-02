import React from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';
import type {ClaimDocument} from '../types';
import {isImageDocument} from '../utils/documentPicker';
import {fileKindLabel, formatFileSize, truncateMiddle} from '../utils/format';

/**
 * One attached document: thumbnail, file name and size.
 *
 * Images get a real preview from the picker URI. Anything else (and the seeded
 * demo claims, which have no URI) falls back to a chip with the file extension.
 */
export default function DocumentTile({
  document,
  onRemove,
}: {
  document: ClaimDocument;
  onRemove?: () => void;
}) {
  const kind = fileKindLabel(document.mimeType, document.name);

  return (
    <View style={styles.tile}>
      {isImageDocument(document) ? (
        <Image
          source={{uri: document.uri}}
          style={styles.thumbnail}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.thumbnail, styles.thumbnailFallback]}>
          <Text style={styles.thumbnailText}>{kind}</Text>
        </View>
      )}

      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={1}>
          {truncateMiddle(document.name, 30)}
        </Text>
        <Text style={styles.size}>
          {`${kind} · ${formatFileSize(document.size)}`}
        </Text>
      </View>

      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${document.name}`}
          style={styles.remove}>
          <Text style={styles.removeText}>{'✕'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const THUMB_SIZE = 48;

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  thumbnail: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.sm,
    backgroundColor: colors.neutralSoft,
  },
  thumbnailFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  thumbnailText: {
    ...typography.caption,
    color: colors.primary,
    fontSize: 11,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.bodyStrong,
    color: colors.text,
    fontSize: 14,
  },
  size: {
    ...typography.caption,
    color: colors.textMuted,
  },
  remove: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  removeText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
