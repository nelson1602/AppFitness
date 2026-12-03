import { router } from 'expo-router';
import { View } from 'react-native';

import { useLocalization, type TranslationKey } from '@/shared/localization';
import { AppText, GlassRow } from '@/shared/presentation';
import { useTheme } from '@/shared/theme';

import type { WatchStatus } from '../application/health-connect.store';
import { HealthSourcePicker } from './HealthSourcePicker';

const STATUS_KEY: Partial<Record<WatchStatus, TranslationKey>> = {
  connected: 'profile.watch.connected',
  'not-connected': 'profile.watch.notConnected',
  'needs-update': 'profile.watch.needsUpdate',
};

/**
 * Perfil → "Reloj y Health Connect" (ADR-P048): the connection, which opens
 * the rationale screen, and the data source (which app's data are read).
 * Rendered by Perfil only when the watch UI shows. The water goal has its own
 * Perfil panel, with or without a watch (ADR-P048 amendment 3).
 */
export function HealthConnectSettings({ status }: { status: WatchStatus }) {
  const { spacing } = useTheme();
  const { t } = useLocalization();
  const statusKey = STATUS_KEY[status];

  return (
    <View style={{ gap: spacing.md }}>
      <AppText tone="onStageVariant" testID="profile-watch-subtitle" variant="caption">
        {t('watch.subtitle')}
      </AppText>
      <GlassRow
        detail={statusKey ? t(statusKey) : undefined}
        icon="watch"
        label={t('healthConnect.title')}
        onPress={() => router.push('/health-connect')}
        testID="profile-health-connect"
      />
      {status === 'connected' ? <HealthSourcePicker /> : null}
    </View>
  );
}
