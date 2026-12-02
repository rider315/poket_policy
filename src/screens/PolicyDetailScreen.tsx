import React, {useCallback} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import {fetchPolicyById} from '../api/mockApi';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import DetailRow from '../components/DetailRow';
import Screen from '../components/Screen';
import SectionHeading from '../components/SectionHeading';
import StatusBadge from '../components/StatusBadge';
import {ErrorState, LoadingState} from '../components/StateViews';
import {useClaims} from '../context/ClaimsContext';
import {useAsync} from '../hooks/useAsync';
import type {AppTabParamList, PoliciesStackParamList} from '../navigation/types';
import {colors, radius, spacing, typography} from '../theme';
import {claimTone, policyTone} from '../theme/statusTone';
import type {Policy} from '../types';
import {daysBetween, formatCurrency, formatDate, todayIso} from '../utils/format';

type Props = NativeStackScreenProps<PoliciesStackParamList, 'PolicyDetail'>;

/**
 * Everything about one policy, plus the entry point for raising a claim
 * against it.
 */
export default function PolicyDetailScreen({navigation, route}: Props) {
  const {policyId} = route.params;
  const {claimsForPolicy} = useClaims();

  const {data, isLoading, error, reload} = useAsync<Policy>(
    () => fetchPolicyById(policyId),
    [policyId],
  );

  const openClaim = useCallback(
    (claimId: string) => {
      // Claims live in the other tab, so the jump goes through the parent.
      // `initial: false` keeps the claims list underneath the detail screen,
      // so the back button returns to it rather than to an empty stack.
      navigation
        .getParent<BottomTabNavigationProp<AppTabParamList>>()
        ?.navigate('ClaimsTab', {
          screen: 'ClaimDetail',
          params: {claimId},
          initial: false,
        });
    },
    [navigation],
  );

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Opening policy" />
      </Screen>
    );
  }

  if (error || !data) {
    return (
      <Screen>
        <ErrorState
          message={error ?? 'That policy is no longer available.'}
          onRetry={reload}
        />
      </Screen>
    );
  }

  const policy = data;
  const relatedClaims = claimsForPolicy(policy.id);
  const canRaiseClaim = policy.status === 'Active';
  const daysLeft = daysBetween(todayIso(), policy.endDate);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <Text style={styles.category}>{policy.category.toUpperCase()}</Text>
            <StatusBadge
              label={policy.status}
              tone={policyTone(policy.status)}
            />
          </View>
          <Text style={styles.title}>{policy.title}</Text>
          <Text style={styles.policyNumber}>{policy.policyNumber}</Text>
          <Text style={styles.insurer}>{policy.insurer}</Text>

          {canRaiseClaim && daysLeft >= 0 ? (
            <View style={styles.noticeInfo}>
              <Text style={styles.noticeInfoText}>
                {daysLeft === 0
                  ? 'Cover ends today.'
                  : `Renews in ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'}.`}
              </Text>
            </View>
          ) : null}
        </Card>

        <View style={styles.section}>
          <SectionHeading title="Cover" />
          <Card>
            <DetailRow
              label="Sum insured"
              value={formatCurrency(policy.sumInsured)}
              emphasis
            />
            <DetailRow
              label="Premium"
              value={`${formatCurrency(policy.premium)} / year`}
            />
            <DetailRow
              label="Policy period"
              value={`${formatDate(policy.startDate)} to ${formatDate(
                policy.endDate,
              )}`}
            />
            <DetailRow label="Policy holder" value={policy.holderName} />
            <DetailRow label="Nominee" value={policy.nominee} divider={false} />
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading title="What is covered" />
          <Card style={styles.coverageCard}>
            {policy.coverages.map(coverage => (
              <View key={coverage} style={styles.coverageRow}>
                <View style={styles.bullet} />
                <Text style={styles.coverageText}>{coverage}</Text>
              </View>
            ))}
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading
            title="Claims on this policy"
            hint={relatedClaims.length === 0 ? 'None yet' : undefined}
          />
          {relatedClaims.length === 0 ? (
            <Card>
              <Text style={styles.noClaims}>
                No claims have been raised against this policy.
              </Text>
            </Card>
          ) : (
            <Card style={styles.claimsCard}>
              {relatedClaims.map((claim, index) => (
                <Pressable
                  key={claim.id}
                  onPress={() => openClaim(claim.id)}
                  style={[
                    styles.claimRow,
                    index < relatedClaims.length - 1 && styles.claimRowDivider,
                  ]}>
                  <View style={styles.claimRowText}>
                    <Text style={styles.claimNumber}>{claim.claimNumber}</Text>
                    <Text style={styles.claimMeta}>
                      {`${claim.claimType} · ${formatDate(
                        claim.incidentDate,
                      )}`}
                    </Text>
                  </View>
                  <StatusBadge
                    label={claim.status}
                    tone={claimTone(claim.status)}
                    size="sm"
                  />
                </Pressable>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {canRaiseClaim ? (
          <AppButton
            label="Raise a claim"
            onPress={() =>
              navigation.navigate('RaiseClaim', {
                policyId: policy.id,
                policyNumber: policy.policyNumber,
                policyTitle: policy.title,
              })
            }
          />
        ) : (
          <View style={styles.noticeMuted}>
            <Text style={styles.noticeMutedText}>
              {`Claims can only be raised on an active policy. This one is ${policy.status.toLowerCase()}.`}
            </Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  hero: {
    gap: spacing.xs,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  category: {
    ...typography.caption,
    color: colors.textSubtle,
    letterSpacing: 0.8,
  },
  title: {
    ...typography.title,
    color: colors.text,
  },
  policyNumber: {
    ...typography.bodyStrong,
    color: colors.primary,
    letterSpacing: 0.4,
  },
  insurer: {
    ...typography.body,
    color: colors.textMuted,
  },
  noticeInfo: {
    marginTop: spacing.lg,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  noticeInfoText: {
    ...typography.caption,
    color: colors.primary,
  },
  section: {
    gap: spacing.md,
  },
  coverageCard: {
    gap: spacing.md,
  },
  coverageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
    marginTop: 7,
  },
  coverageText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    lineHeight: 21,
  },
  noClaims: {
    ...typography.body,
    color: colors.textMuted,
  },
  claimsCard: {
    paddingVertical: spacing.xs,
  },
  claimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  claimRowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  claimRowText: {
    flex: 1,
    gap: 2,
  },
  claimNumber: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  claimMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  footer: {
    padding: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  noticeMuted: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  noticeMutedText: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
