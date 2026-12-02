import React, {useState} from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import {DEMO_CREDENTIALS} from '../api/mockApi';
import AppButton from '../components/AppButton';
import Card from '../components/Card';
import LabelledInput from '../components/LabelledInput';
import Screen from '../components/Screen';
import {useAuth} from '../context/AuthContext';
import {colors, radius, spacing, typography} from '../theme';

/**
 * Mock sign-in. Credentials are checked by `mockApi.signIn` against one
 * hardcoded account, and the hint card spells them out so the app can be
 * opened without digging through the code.
 */
export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const {signIn, isSigningIn, error, clearError} = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState(false);

  const emailMissing = touched && email.trim().length === 0;
  const passwordMissing = touched && password.length === 0;

  const handleSubmit = () => {
    setTouched(true);
    if (email.trim().length === 0 || password.length === 0) {
      return;
    }
    signIn(email, password);
  };

  const fillDemoCredentials = () => {
    clearError();
    setTouched(false);
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
  };

  return (
    <Screen>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {paddingTop: insets.top + spacing.xxxl, paddingBottom: insets.bottom + spacing.xxl},
        ]}
        keyboardShouldPersistTaps="handled">
        <View style={styles.brand}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>PP</Text>
          </View>
          <Text style={styles.title}>PolicyPocket</Text>
          <Text style={styles.subtitle}>
            Your policies and claims, in one place.
          </Text>
        </View>

        <Card style={styles.form}>
          <Text style={styles.formTitle}>Sign in</Text>

          <LabelledInput
            label="Email"
            value={email}
            onChangeText={next => {
              clearError();
              setEmail(next);
            }}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            error={emailMissing ? 'Enter your email' : null}
          />

          <LabelledInput
            label="Password"
            value={password}
            onChangeText={next => {
              clearError();
              setPassword(next);
            }}
            placeholder="Enter your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            error={passwordMissing ? 'Enter your password' : null}
          />

          <Pressable
            onPress={() => setShowPassword(current => !current)}
            hitSlop={8}
            accessibilityRole="button">
            <Text style={styles.toggle}>
              {showPassword ? 'Hide password' : 'Show password'}
            </Text>
          </Pressable>

          {error ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <AppButton
            label="Sign in"
            onPress={handleSubmit}
            loading={isSigningIn}
            style={styles.submit}
          />
        </Card>

        <Card style={styles.hint}>
          <Text style={styles.hintTitle}>Demo account</Text>
          <Text style={styles.hintLine}>{DEMO_CREDENTIALS.email}</Text>
          <Text style={styles.hintLine}>{DEMO_CREDENTIALS.password}</Text>
          <AppButton
            label="Fill these in"
            onPress={fillDemoCredentials}
            variant="ghost"
            size="sm"
            style={styles.hintButton}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    gap: spacing.xl,
  },
  brand: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  logoText: {
    ...typography.title,
    color: colors.white,
    letterSpacing: 0.5,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  form: {
    gap: spacing.lg,
  },
  formTitle: {
    ...typography.title,
    color: colors.text,
  },
  toggle: {
    ...typography.label,
    color: colors.primary,
    alignSelf: 'flex-start',
  },
  errorBanner: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: {
    ...typography.body,
    color: colors.danger,
  },
  submit: {
    marginTop: spacing.xs,
  },
  hint: {
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
  },
  hintTitle: {
    ...typography.label,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  hintLine: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  hintButton: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
});
