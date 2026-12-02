import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import ClaimDetailScreen from '../screens/ClaimDetailScreen';
import ClaimsListScreen from '../screens/ClaimsListScreen';
import PolicyDetailScreen from '../screens/PolicyDetailScreen';
import PolicyListScreen from '../screens/PolicyListScreen';
import RaiseClaimScreen from '../screens/RaiseClaimScreen';
import {colors, typography} from '../theme';
import type {
  AppTabParamList,
  ClaimsStackParamList,
  PoliciesStackParamList,
} from './types';

/**
 * Two tabs, each with its own stack:
 *
 *   Policies : list -> detail -> raise claim
 *   Claims   : list -> claim detail
 *
 * Keeping the stacks separate means the back button inside a tab behaves the
 * way the customer expects, and the two tabs keep their own history.
 */

const PoliciesStack = createNativeStackNavigator<PoliciesStackParamList>();
const ClaimsStack = createNativeStackNavigator<ClaimsStackParamList>();
const Tabs = createBottomTabNavigator<AppTabParamList>();

const stackScreenOptions = {
  headerStyle: {backgroundColor: colors.surface},
  headerTitleStyle: {...typography.heading, color: colors.text},
  headerTintColor: colors.primary,
  headerShadowVisible: false,
  contentStyle: {backgroundColor: colors.background},
} as const;

function PoliciesStackNavigator() {
  return (
    <PoliciesStack.Navigator screenOptions={stackScreenOptions}>
      <PoliciesStack.Screen
        name="PolicyList"
        component={PolicyListScreen}
        options={{title: 'My policies'}}
      />
      <PoliciesStack.Screen
        name="PolicyDetail"
        component={PolicyDetailScreen}
        options={{title: 'Policy details'}}
      />
      <PoliciesStack.Screen
        name="RaiseClaim"
        component={RaiseClaimScreen}
        options={{title: 'Raise a claim'}}
      />
    </PoliciesStack.Navigator>
  );
}

function ClaimsStackNavigator() {
  return (
    <ClaimsStack.Navigator screenOptions={stackScreenOptions}>
      <ClaimsStack.Screen
        name="ClaimsList"
        component={ClaimsListScreen}
        options={{title: 'My claims'}}
      />
      <ClaimsStack.Screen
        name="ClaimDetail"
        component={ClaimDetailScreen}
        options={{title: 'Claim status'}}
      />
    </ClaimsStack.Navigator>
  );
}

/** Text glyphs keep the tab bar icon-library free. */
function TabIcon({glyph, focused}: {glyph: string; focused: boolean}) {
  return (
    <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      {glyph}
    </Text>
  );
}

/** Icon renderers live at module level so the tabs keep a stable identity. */
const renderPoliciesIcon = ({focused}: {focused: boolean}) => (
  <TabIcon glyph={'◆'} focused={focused} />
);

const renderClaimsIcon = ({focused}: {focused: boolean}) => (
  <TabIcon glyph={'●'} focused={focused} />
);

/** Height of the tab bar itself, before the system navigation bar is added. */
const TAB_BAR_CONTENT_HEIGHT = 58;

export default function AppNavigator() {
  // The app draws edge to edge, so the tab bar has to reserve room for the
  // system navigation bar itself. Without this the labels sit underneath the
  // gesture pill or the three-button bar and get clipped.
  const insets = useSafeAreaInsets();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarStyle: [
          styles.tabBar,
          {
            height: TAB_BAR_CONTENT_HEIGHT + insets.bottom,
            paddingBottom: insets.bottom + 6,
          },
        ],
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tabs.Screen
        name="PoliciesTab"
        component={PoliciesStackNavigator}
        options={{
          title: 'Policies',
          tabBarIcon: renderPoliciesIcon,
        }}
      />
      <Tabs.Screen
        name="ClaimsTab"
        component={ClaimsStackNavigator}
        options={{
          title: 'Claims',
          tabBarIcon: renderClaimsIcon,
        }}
      />
    </Tabs.Navigator>
  );
}

const styles = StyleSheet.create({
  // Height and bottom padding are added at render time from the safe-area
  // inset, since they depend on the device's navigation style.
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    paddingTop: 6,
  },
  tabLabel: {
    ...typography.caption,
  },
  tabIcon: {
    fontSize: 15,
    color: colors.textSubtle,
  },
  tabIconFocused: {
    color: colors.primary,
  },
});
