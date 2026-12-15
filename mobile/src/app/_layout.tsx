import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

import {
  startAppConfigWatch,
  UpdateRequiredScreen,
  useUpdateRequired,
} from '@/features/app-config';
import { AccessGateRedirect } from '@/features/authentication/presentation/access-gate-redirect';
import { registerDayRollover } from '@/features/dashboard/application/use-home-data';
import { registerWeightFollow } from '@/features/dashboard/application/weight-follow';
import { EvaluationGateRedirect } from '@/features/evaluation/presentation/evaluation-gate-redirect';
import { registerNutritionSyncAppliers } from '@/features/nutrition';
import { registerProgressSyncAppliers } from '@/features/progress';
import { initializeSubscriptionAccessEnforcement } from '@/features/subscriptions';
import { registerWaterSyncAppliers } from '@/features/water/infrastructure/sync-appliers';
import { registerWeeklyPlanSyncAppliers } from '@/features/weekly-plan/infrastructure/sync-appliers';
import { registerWellnessSyncAppliers } from '@/features/wellness';
import { registerProfileSyncAppliers } from '@/features/profile';
import { ReminderOpenHandler } from '@/features/reminders/presentation/ReminderOpenHandler';
import { initializeReminders } from '@/features/reminders/reminders-runtime';
import { initializeWelcomeGate } from '@/features/shell/application/welcome-gate';
import { registerWorkoutSyncAppliers } from '@/features/workout';
import { startLocalDayWatch } from '@/shared/application/local-day';
import { initMonitoring } from '@/shared/infrastructure/monitoring/sentry';
import { startReadOnlySinceTracking } from '@/shared/infrastructure/read-only-since';
import { DocumentHead, useLocalization } from '@/shared/localization';
import { holdSplashForBrandFonts, useBrandFonts, useTheme } from '@/shared/theme';

// Composition root: features register their sync appliers once at app
// load. The sync worker itself runs on demand (no scheduling yet).
// Monitoring is a no-op unless the build injects a Sentry DSN
// (ADR-P010) — dev, tests, and E2E builds run without it.
initMonitoring();
// ADR-P034 Amendment A item 12: the purchase runtime (RevenueCat SDK) starts
// only once the server's paywall switch is on; this wires access to it.
initializeSubscriptionAccessEnforcement();
// ADR-P034 Amendment A: the read-only view clock's "first seen" fallback.
startReadOnlySinceTracking();
registerProfileSyncAppliers();
registerNutritionSyncAppliers();
registerWorkoutSyncAppliers();
registerProgressSyncAppliers();
registerWellnessSyncAppliers();
registerWeeklyPlanSyncAppliers();
registerWaterSyncAppliers();
// The welcome screen is owed once after each sign-in (ADR-P039 D5).
initializeWelcomeGate();
// BUG-045: "today" follows the local day while the app stays open.
registerDayRollover();
startLocalDayWatch();
// BUG-062: Inicio's evaluation follows the latest weigh-in, local or synced.
registerWeightFollow();
// ADR-P050: local reminders follow the plan, the logs and access (native only).
initializeReminders();
// ADR-P049 amendment 1: the public app config (maintenance notice), at start
// and on each return to the foreground, at most once a minute.
startAppConfigWatch();
// Native: no screen paints before the brand faces are ready (ADR-P037).
holdSplashForBrandFonts();

export default function RootLayout() {
  const theme = useTheme();
  useLocalization();
  const fontsReady = useBrandFonts();
  const updateRequired = useUpdateRequired();

  // Bridge our design tokens into the navigation container so native
  // navigation surfaces (headers, backgrounds) match the app theme.
  const navigationTheme = {
    ...(theme.dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme.dark ? DarkTheme.colors : DefaultTheme.colors),
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.onSurface,
      border: theme.colors.divider,
    },
  };

  // The splash is still up on native until the faces settle (see useBrandFonts).
  if (!fontsReady) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      {/* Web document title and lang (BUG-016, ADR-P032). Renders null on
          native, where Stack.Screen options.title remains the only mechanism. */}
      <DocumentHead />
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      {/* ADR-P049 amendment 1: below the server's minimum Android build, the
          update screen covers the app. The navigator stays mounted (Expo
          Router needs it for any router call) but is hidden from touch and
          from screen readers. Only the UI changes: sync, the session and
          local data carry on untouched. */}
      <View
        style={styles.fill}
        importantForAccessibility={updateRequired ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={updateRequired}
        pointerEvents={updateRequired ? 'none' : 'auto'}
        testID="root-navigator"
      >
        {/* v10 Block C: every pushed screen looks like the tabs — the solid dark
            stage with the top glow behind a transparent header, drawn by the
            screen itself (`StageScreen`), which starts its content below the
            header. The auth screens keep an opaque header of their own. */}
        <Stack
          screenOptions={{
            headerTransparent: true,
            headerStyle: { backgroundColor: 'transparent' },
            headerTintColor: theme.colors.onStage,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: theme.colors.stage },
          }}
        >
          {/* The tab shell and the welcome screen draw their own headers (ADR-P039). */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
          <Stack.Screen name="verify-pending" options={{ headerShown: false }} />
        </Stack>
      </View>
      {/* Mandatory email verification (ADR-P041): no data route stays open
          for an account that still owes a step. */}
      <AccessGateRedirect />
      {/* The first-run Evaluación física after verification (v8 Block 2). */}
      <EvaluationGateRedirect />
      {/* ADR-P050: a tapped reminder opens its screen once the navigator exists. */}
      <ReminderOpenHandler />
      {updateRequired ? (
        <View style={StyleSheet.absoluteFill} testID="update-required-overlay">
          <UpdateRequiredScreen />
        </View>
      ) : null}
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
