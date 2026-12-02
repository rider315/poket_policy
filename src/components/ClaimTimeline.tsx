import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors, radius, spacing, typography} from '../theme';
import type {Claim} from '../types';
import {buildTimelineSteps} from '../utils/claimTimeline';
import type {TimelineStep} from '../utils/claimTimeline';
import {formatDateTime} from '../utils/format';

/**
 * Renders the Submitted -> Under review -> Approved/Rejected progress.
 *
 * `compact` is the three-dot strip shown on each claim card in the list.
 * `detailed` is the vertical version on the claim detail screen, with the
 * timestamp and note for every step that has been reached.
 *
 * The step list itself comes from `buildTimelineSteps`, so this file only
 * decides how things look.
 */
export default function ClaimTimeline({
  claim,
  variant = 'compact',
}: {
  claim: Claim;
  variant?: 'compact' | 'detailed';
}) {
  const steps = buildTimelineSteps(claim);

  return variant === 'compact' ? (
    <CompactTimeline steps={steps} />
  ) : (
    <DetailedTimeline steps={steps} />
  );
}

/** Pending steps are grey; a reached decision turns green or red. */
function stepColor(step: TimelineStep): string {
  if (step.state === 'rejected') {
    return colors.danger;
  }
  if (step.state === 'pending') {
    return colors.textSubtle;
  }
  if (step.key === 'decision') {
    return colors.success;
  }
  return colors.primary;
}

const isReached = (step: TimelineStep) => step.state !== 'pending';

function CompactTimeline({steps}: {steps: TimelineStep[]}) {
  return (
    <View>
      <View style={styles.dotsRow}>
        {steps.map((step, index) => (
          <React.Fragment key={step.key}>
            {index > 0 ? (
              <View
                style={[
                  styles.connector,
                  isReached(step) && {backgroundColor: stepColor(step)},
                ]}
              />
            ) : null}
            <View
              style={[
                styles.dot,
                isReached(step)
                  ? {backgroundColor: stepColor(step)}
                  : styles.dotPending,
                step.state === 'current' && styles.dotCurrent,
              ]}
            />
          </React.Fragment>
        ))}
      </View>

      <View style={styles.labelsRow}>
        {steps.map((step, index) => (
          <Text
            key={step.key}
            numberOfLines={2}
            style={[
              styles.compactLabel,
              index === 0 && styles.alignStart,
              index === 1 && styles.alignCentre,
              index === 2 && styles.alignEnd,
              isReached(step) && {color: stepColor(step)},
              step.state === 'current' && styles.compactLabelCurrent,
            ]}>
            {step.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

function DetailedTimeline({steps}: {steps: TimelineStep[]}) {
  return (
    <View>
      {steps.map((step, index) => {
        const colour = stepColor(step);
        const reached = isReached(step);
        const isLast = index === steps.length - 1;

        return (
          <View key={step.key} style={styles.detailRow}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.railDot,
                  reached ? {backgroundColor: colour} : styles.dotPending,
                  step.state === 'current' && styles.dotCurrent,
                ]}
              />
              {!isLast ? (
                <View
                  style={[
                    styles.railLine,
                    isReached(steps[index + 1]) && {backgroundColor: colour},
                  ]}
                />
              ) : null}
            </View>

            <View style={[styles.detailBody, isLast && styles.detailBodyLast]}>
              <Text
                style={[
                  styles.detailLabel,
                  reached ? {color: colors.text} : styles.detailLabelPending,
                ]}>
                {step.label}
              </Text>
              <Text style={styles.detailMeta}>
                {step.at ? formatDateTime(step.at) : 'Not reached yet'}
              </Text>
              {step.note ? (
                <Text style={styles.detailNote}>{step.note}</Text>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const DOT_SIZE = 12;
const RAIL_DOT_SIZE = 14;

const styles = StyleSheet.create({
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
  dotPending: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
  },
  dotCurrent: {
    borderWidth: 3,
    borderColor: colors.surface,
    transform: [{scale: 1.3}],
  },
  connector: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  compactLabel: {
    ...typography.caption,
    color: colors.textSubtle,
    flex: 1,
    fontSize: 11,
  },
  compactLabelCurrent: {
    fontWeight: '700',
  },
  alignStart: {
    textAlign: 'left',
  },
  alignCentre: {
    textAlign: 'center',
  },
  alignEnd: {
    textAlign: 'right',
  },
  detailRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rail: {
    alignItems: 'center',
    width: RAIL_DOT_SIZE,
  },
  railDot: {
    width: RAIL_DOT_SIZE,
    height: RAIL_DOT_SIZE,
    borderRadius: RAIL_DOT_SIZE / 2,
    marginTop: 3,
  },
  railLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border,
    marginVertical: 4,
    borderRadius: radius.sm,
  },
  detailBody: {
    flex: 1,
    paddingBottom: spacing.xl,
    gap: 2,
  },
  detailBodyLast: {
    paddingBottom: 0,
  },
  detailLabel: {
    ...typography.bodyStrong,
  },
  detailLabelPending: {
    color: colors.textSubtle,
  },
  detailMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  detailNote: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
});
