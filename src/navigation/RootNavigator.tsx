import React from 'react';
import {NavigationContainer} from '@react-navigation/native';

import {ClaimsProvider} from '../context/ClaimsContext';
import {useAuth} from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import AppNavigator from './AppNavigator';

/**
 * Decides whether the customer sees the login screen or the app.
 *
 * The signed-in half of the tree is mounted only while there is a user, and
 * `ClaimsProvider` sits inside it. Signing out therefore unmounts the
 * navigator, the provider and every bit of claim state in one go, which is
 * exactly what "logout clears state" needs.
 */
export default function RootNavigator() {
  const {user} = useAuth();

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <ClaimsProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </ClaimsProvider>
  );
}
