import { useEffect, useState } from 'react';
import { AppState, Modal, ScrollView, View } from 'react-native';

import { useSession } from '@/features/authentication';
import { useLocalization } from '@/shared/localization';
import { AppButton, Banner, Card } from '@/shared/presentation';
import { PaidWriteDisabledProvider } from '@/shared/presentation/paid-write-context';
import { useTheme } from '@/shared/theme';

import type { MaintenanceNotice } from '../domain/app-config';
import {
  localReceipt,
  remoteReceipt,
  saveLocalReceipt,
  syncReceipt,
} from '../infrastructure/notice-receipt';

const readInSession = new Map<string | null, string>();

export function NoticePopup({ notice, id }: { notice: MaintenanceNotice; id: string }) {
  const { status, session } = useSession();
  const userId = session?.user.id ?? null;
  const { language, t } = useLocalization();
  const { colors, spacing } = useTheme();
  const [visibleNotice, setVisibleNotice] = useState<{ id: string; userId: string | null } | null>(
    null,
  );
  const [dismissedFor, setDismissedFor] = useState<{ userId: string | null } | null>(null);

  useEffect(() => {
    if (status === 'unknown') return;
    let active = true;
    let sequence = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const expiration = notice.expiresAt ? Date.parse(notice.expiresAt) : Infinity;
    function checkExpiration() {
      if (expiration <= Date.now()) {
        setVisibleNotice(null);
      } else if (Number.isFinite(expiration)) {
        timer = setTimeout(checkExpiration, Math.min(expiration - Date.now(), 2_147_483_647));
      }
    }
    async function refresh() {
      const attempt = ++sequence;
      const local = readInSession.get(userId) ?? (await localReceipt(userId));
      if (userId && local === id) void syncReceipt(userId, id);
      const receipt = local === id || !userId ? local : await remoteReceipt(userId);
      if (!active || attempt !== sequence) return;
      setVisibleNotice(
        receipt !== id && readInSession.get(userId) !== id && expiration > Date.now()
          ? { id, userId }
          : null,
      );
    }
    checkExpiration();
    void refresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [id, notice.expiresAt, status, userId]);

  function acknowledge() {
    readInSession.set(userId, id);
    setVisibleNotice(null);
    void saveLocalReceipt(userId, id);
    if (userId) void syncReceipt(userId, id);
  }

  if (
    dismissedFor?.userId === userId ||
    visibleNotice?.id !== id ||
    visibleNotice.userId !== userId
  )
    return null;
  return (
    <Modal
      transparent
      animationType="fade"
      visible
      onRequestClose={() => setDismissedFor({ userId })}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: spacing.lg,
          backgroundColor: colors.background,
        }}
      >
        <Card accessibilityViewIsModal>
          <ScrollView style={{ maxHeight: 320 }}>
            <Banner title={t('appConfig.maintenance.title')} tone={notice.tone}>
              {notice.message[language]}
            </Banner>
          </ScrollView>
          <PaidWriteDisabledProvider disabled={false}>
            <AppButton onPress={acknowledge}>
              {language === 'es' ? 'Leído' : 'Mark as read'}
            </AppButton>
          </PaidWriteDisabledProvider>
        </Card>
      </View>
    </Modal>
  );
}
