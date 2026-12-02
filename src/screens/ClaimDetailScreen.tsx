import React from 'react';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import Card from '../components/Card';
import ClaimTimeline from '../components/ClaimTimeline';
import DetailRow from '../components/DetailRow';
import DocumentTile from '../components/DocumentTile';
import Screen from '../components/Screen';
import SectionHeading from '../components/SectionHeading';
import StatusBadge from '../components/StatusBadge';
import {ErrorState} from '../components/StateViews';
import {useClaims} from '../context/ClaimsContext';
import type {ClaimsStackParamList} from '../navigation/types';
import {colors, spacing, typography} from '../theme';
import {claimTone} from '../theme/statusTone';
import {formatDate, formatDateTime} from '../utils/format';

type Props = NativeStackScreenProps<ClaimsStackParamList, 'ClaimDetail'>;

/** One claim in full: the status timeline, the details and the attachments. */
export default function ClaimDetailScreen({route}: Props) {
  const {claimId} = route.params;
  const {findClaim} = useClaims();
  const claim = findClaim(claimId);

  if (!claim) {
    return (
      <Screen>
        <ErrorState message="This claim is no longer available." />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroText}>
              <Text style={styles.claimNumber}>{claim.claimNumber}</Text>
              <Text style={styles.claimType}>{claim.claimType}</Text>
            </View>
            <StatusBadge label={claim.status} tone={claimTone(claim.status)} />
          </View>
          <Text style={styles.submittedAt}>
            {`Raised on ${formatDateTime(claim.createdAt)}`}
          </Text>
        </Card>

        <View style={styles.section}>
          <SectionHeading title="Progress" />
          <Card>
            <ClaimTimeline claim={claim} variant="detailed" />
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading title="Claim details" />
          <Card>
            <DetailRow label="Policy" value={claim.policyNumber} />
            <DetailRow label="Claim type" value={claim.claimType} />
            <DetailRow
              label="Incident date"
              value={formatDate(claim.incidentDate)}
              divider={false}
            />
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading title="What happened" />
          <Card>
            <Text style={styles.description}>{claim.description}</Text>
          </Card>
        </View>

        <View style={styles.section}>
          <SectionHeading
            title="Documents"
            hint={
              claim.documents.length === 1
                ? '1 attached'
                : `${claim.documents.length} attached`
            }
          />
          <View style={styles.documentList}>
            {claim.documents.map(document => (
              <DocumentTile key={document.id} document={document} />
            ))}
          </View>
        </View>
      </ScrollView>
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
    gap: spacing.sm,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  heroText: {
    flex: 1,
    gap: 2,
  },
  claimNumber: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  claimType: {
    ...typography.title,
    color: colors.text,
  },
  submittedAt: {
    ...typography.caption,
    color: colors.textSubtle,
  },
  section: {
    gap: spacing.md,
  },
  description: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
  },
  documentList: {
    gap: spacing.sm,
  },
});
