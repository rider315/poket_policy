import React, {useCallback, useLayoutEffect, useMemo, useState} from 'react';
import {Alert, FlatList, Pressable, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import {fetchPolicies} from '../api/mockApi';
import ChipSelector from '../components/ChipSelector';
import type {ChipOption} from '../components/ChipSelector';
import PolicyCard from '../components/PolicyCard';
import Screen from '../components/Screen';
import SearchBar from '../components/SearchBar';
import {EmptyState, ErrorState, LoadingState} from '../components/StateViews';
import {useAuth} from '../context/AuthContext';
import {useAsync} from '../hooks/useAsync';
import type {PoliciesStackParamList} from '../navigation/types';
import {colors, spacing, typography} from '../theme';
import {POLICY_STATUSES} from '../types';
import type {Policy, PolicyStatus} from '../types';

type Props = NativeStackScreenProps<PoliciesStackParamList, 'PolicyList'>;

/** `All` plus the three real statuses. */
type StatusFilter = 'All' | PolicyStatus;

/**
 * The policy wallet: everything the customer holds, searchable by policy
 * number and filterable by status.
 */
export default function PolicyListScreen({navigation}: Props) {
  const {user, signOut} = useAuth();
  const {data, isLoading, isRefreshing, error, reload} = useAsync<Policy[]>(
    fetchPolicies,
    [],
  );

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  // Memoised so the fallback empty array stays referentially stable and the
  // filtering below does not re-run on every render.
  const policies = useMemo(() => data ?? [], [data]);

  const confirmSignOut = useCallback(() => {
    Alert.alert('Log out', 'You will need to sign in again to continue.', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Log out', style: 'destructive', onPress: signOut},
    ]);
  }, [signOut]);

  // The log out control lives in the header of this, the first screen.
  useLayoutEffect(() => {
    navigation.setOptions({
      // A render callback is how react-navigation takes header buttons.
      // eslint-disable-next-line react/no-unstable-nested-components
      headerRight: () => <LogoutButton onPress={confirmSignOut} />,
    });
  }, [navigation, confirmSignOut]);

  /** Counts sit on the filter chips, so they are built from the full list. */
  const statusOptions = useMemo<ChipOption<StatusFilter>[]>(() => {
    const options: ChipOption<StatusFilter>[] = [
      {value: 'All', label: 'All', count: policies.length},
    ];
    POLICY_STATUSES.forEach(status => {
      options.push({
        value: status,
        label: status,
        count: policies.filter(policy => policy.status === status).length,
      });
    });
    return options;
  }, [policies]);

  /**
   * Search matches the policy number first, and the policy name as a
   * convenience. Both comparisons ignore case and surrounding spaces.
   */
  const visiblePolicies = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return policies.filter(policy => {
      const matchesStatus =
        statusFilter === 'All' || policy.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }
      if (needle.length === 0) {
        return true;
      }
      return (
        policy.policyNumber.toLowerCase().includes(needle) ||
        policy.title.toLowerCase().includes(needle)
      );
    });
  }, [policies, query, statusFilter]);

  const openPolicy = useCallback(
    (policyId: string) => navigation.navigate('PolicyDetail', {policyId}),
    [navigation],
  );

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Fetching your policies" />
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

  const hasFiltersApplied = query.trim().length > 0 || statusFilter !== 'All';

  return (
    <Screen>
      <FlatList
        data={visiblePolicies}
        keyExtractor={policy => policy.id}
        renderItem={({item}) => (
          <PolicyCard policy={item} onPress={() => openPolicy(item.id)} />
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={ListSeparator}
        refreshing={isRefreshing}
        onRefresh={reload}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.greeting}>
              {`Hello, ${user?.name.split(' ')[0] ?? 'there'}`}
            </Text>
            <Text style={styles.subGreeting}>
              {policies.length === 1
                ? '1 policy in your wallet'
                : `${policies.length} policies in your wallet`}
            </Text>

            <View style={styles.controls}>
              <SearchBar
                value={query}
                onChangeText={setQuery}
                placeholder="Search by policy number or name"
              />
              <ChipSelector
                options={statusOptions}
                selected={statusFilter}
                onSelect={setStatusFilter}
              />
            </View>

            <Text style={styles.resultCount}>
              {visiblePolicies.length === 1
                ? '1 policy'
                : `${visiblePolicies.length} policies`}
              {hasFiltersApplied ? ' found' : ''}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="No policies match"
            message="Try a different policy number, or clear the status filter."
            actionLabel={hasFiltersApplied ? 'Clear filters' : undefined}
            onAction={
              hasFiltersApplied
                ? () => {
                    setQuery('');
                    setStatusFilter('All');
                  }
                : undefined
            }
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

function LogoutButton({onPress}: {onPress: () => void}) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button">
      <Text style={styles.logout}>Log out</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  header: {
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.title,
    color: colors.text,
  },
  subGreeting: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: 2,
  },
  controls: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSubtle,
    marginTop: spacing.lg,
  },
  separator: {
    height: spacing.md,
  },
  logout: {
    ...typography.label,
    color: colors.primary,
  },
});
