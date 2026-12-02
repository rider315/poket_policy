import React, {useCallback, useMemo} from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import ClaimCard from '../components/ClaimCard';
import Screen from '../components/Screen';
import {EmptyState, ErrorState, LoadingState} from '../components/StateViews';
import {useClaims} from '../context/ClaimsContext';
import type {AppTabParamList, ClaimsStackParamList} from '../navigation/types';
import {colors, spacing, typography} from '../theme';
import {isClaimClosed} from '../utils/claimTimeline';

type Props = NativeStackScreenProps<ClaimsStackParamList, 'ClaimsList'>;

/** Every claim raised on the account, newest first, each with its timeline. */
export default function ClaimsListScreen({navigation}: Props) {
  const {claims, isLoading, isRefreshing, error, reload} = useClaims();

  const summary = useMemo(() => {
    const inProgress = claims.filter(claim => !isClaimClosed(claim.status));
    return {
      total: claims.length,
      inProgress: inProgress.length,
      closed: claims.length - inProgress.length,
    };
  }, [claims]);

  const goToPolicies = useCallback(() => {
    navigation
      .getParent<BottomTabNavigationProp<AppTabParamList>>()
      ?.navigate('PoliciesTab', {screen: 'PolicyList'});
  }, [navigation]);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Fetching your claims" />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <ErrorState message={error} onRetry={reload} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={claims}
        keyExtractor={claim => claim.id}
        renderItem={({item}) => (
          <ClaimCard
            claim={item}
            onPress={() =>
              navigation.navigate('ClaimDetail', {claimId: item.id})
            }
          />
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={ListSeparator}
        refreshing={isRefreshing}
        onRefresh={reload}
        ListHeaderComponent={
          claims.length > 0 ? (
            <View style={styles.summary}>
              <SummaryItem label="Total" value={summary.total} />
              <View style={styles.summaryDivider} />
              <SummaryItem label="In progress" value={summary.inProgress} />
              <View style={styles.summaryDivider} />
              <SummaryItem label="Closed" value={summary.closed} />
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            title="No claims yet"
            message="Open an active policy and choose Raise a claim to get started."
            actionLabel="Go to policies"
            onAction={goToPolicies}
          />
        }
      />
    </Screen>
  );
}

/** Defined outside the screen so the list does not get a new component type. */
function ListSeparator() {
  return <View style={styles.separator} />;
}

function SummaryItem({label, value}: {label: string; value: number}) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.md,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    marginBottom: spacing.lg,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  summaryValue: {
    ...typography.title,
    color: colors.text,
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  summaryDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
    backgroundColor: colors.border,
  },
});
