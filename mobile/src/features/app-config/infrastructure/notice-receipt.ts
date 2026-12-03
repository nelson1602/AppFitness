import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { getSessionSnapshot, isSessionCurrent, refreshTokens } from '@/features/authentication';
import { API_BASE_URL } from '@/shared/infrastructure/config/api-config';

function key(userId: string | null): string {
  return `app-notice-receipt.${userId ?? 'guest'}`;
}

export async function localReceipt(userId: string | null): Promise<string | null> {
  try {
    return Platform.OS === 'web'
      ? globalThis.localStorage.getItem(key(userId))
      : await SecureStore.getItemAsync(key(userId));
  } catch {
    return null;
  }
}

export async function saveLocalReceipt(userId: string | null, id: string): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage.setItem(key(userId), id);
    else await SecureStore.setItemAsync(key(userId), id);
  } catch {
    // The in-memory acknowledgment still applies to this session.
  }
}

async function receiptRequest(userId: string, path: string, method: 'GET' | 'PUT') {
  const owner = getSessionSnapshot();
  if (!owner || owner.userId !== userId) return null;
  async function request(token: string) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      return await fetch(`${API_BASE_URL}/app-config/${path}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }
  try {
    let response = await request(owner.accessToken);
    if (response.status === 401 && isSessionCurrent(owner)) {
      await refreshTokens();
      const renewed = getSessionSnapshot();
      if (renewed && isSessionCurrent(owner)) response = await request(renewed.accessToken);
    }
    return isSessionCurrent(owner) && response.ok ? response : null;
  } catch {
    return null;
  }
}

export async function remoteReceipt(userId: string): Promise<string | null> {
  const response = await receiptRequest(userId, 'notice-receipt', 'GET');
  if (!response) return null;
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body && 'id' in body && typeof body.id === 'string')
      return body.id;
  } catch {
    // Treat an unavailable receipt as unknown.
  }
  return null;
}

export async function syncReceipt(userId: string, id: string): Promise<void> {
  await receiptRequest(userId, `notices/${encodeURIComponent(id)}/receipt`, 'PUT');
}
