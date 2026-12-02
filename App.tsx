import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {AuthProvider} from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';

/**
 * PolicyPocket - a policy wallet and claims tracker.
 *
 * The entry point only sets up the providers that have to wrap everything:
 * safe area insets and the auth session. `RootNavigator` then decides whether
 * to show the login screen or the signed-in app.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
