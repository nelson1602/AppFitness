import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { fromBase64, toBase64 } from '../../../shared/infrastructure/crypto/field-cipher';
import { logError } from '../../../shared/infrastructure/logging';

/**
 * The biometric unlock key (ADR-P036 Amendment A).
 *
 * A random 256-bit key lives in SecureStore with `requireAuthentication`, so
 * only the device's biometric hardware can release it. It seals the stored
 * session; the app holds it in memory while open. No biometric data is ever
 * read by the app: the OS performs the check and either releases the key or not.
 *
 * The link marker beside it is **not** secret — just which account is linked.
 */
const UNLOCK_KEY = 'auth.biometric.key.v1';
const LINK_KEY = 'auth.biometric.link.v1';
const KEY_BYTES = 32;

export type KeyRead =
  | { status: 'released'; key: Uint8Array }
  /**
   * The key can never be released again: the OS invalidated it, biometrics
   * were removed, a permanent lockout, or it is gone. Biometrics are turned off.
   */
  | { status: 'invalidated' }
  /**
   * The OS locked biometrics out for now (BUG-058, ADR-P036 Amendment C). The
   * person signs in with the password; the link and the key stay.
   */
  | { status: 'lockout' }
  /** Cancelled, failed or otherwise not released this time. */
  | { status: 'failed' };

/**
 * Only these errors turn biometrics off (ADR-P036 Amendment C, owner
 * 2026-11-30). The texts are expo-secure-store 57.0.4's: Android's
 * `AuthenticationPrompt.convertErrorCode` ("Lockout permanent. …", "No
 * biometrics enrolled. …"), `assertBiometricsSupport` ("No biometrics are
 * currently enrolled") and a keystore `KeyPermanentlyInvalidatedException`
 * that reaches JS wrapped instead of being returned as `null`.
 */
const KEY_GONE = [
  /\bLockout permanent\b/,
  /permanently invalidated/i,
  /No biometrics (enrolled|are currently enrolled)/,
];

/** Android's temporary lockout ("Lockout. Too many attempts…"). */
const ANDROID_LOCKOUT = /\bLockout\b/;

/**
 * iOS reports keychain failures only as text. `errSecAuthFailed` means the
 * item could not be authenticated: biometrics are locked out, or the enrolled
 * biometrics changed (the key uses `.biometryCurrentSet`). The two cannot be
 * told apart, so it is a lockout: the password form, the link kept. After an
 * enrolment change the password sign-in then replaces the link (A5).
 * TEST-006: confirm on a real iPhone which status an enrolment change returns.
 */
const IOS_AUTH_FAILED = 'Authentication failed. Provided passphrase/PIN is incorrect';

function classifyReadError(error: unknown): KeyRead {
  const message = error instanceof Error ? error.message : '';
  if (KEY_GONE.some((pattern) => pattern.test(message))) return { status: 'invalidated' };
  if (Platform.OS === 'android' && ANDROID_LOCKOUT.test(message)) return { status: 'lockout' };
  if (Platform.OS === 'ios' && message.includes(IOS_AUTH_FAILED)) return { status: 'lockout' };
  return { status: 'failed' };
}

function protectedOptions(prompt: string): SecureStore.SecureStoreOptions {
  return { requireAuthentication: true, authenticationPrompt: prompt };
}

/**
 * Creates and stores a new unlock key. Returns it, or `null` if the user did
 * not authenticate. Android asks for biometrics on the write itself; iOS does
 * not prompt when an item is created, so the key is read back once there to
 * confirm that the person linking can actually unlock it.
 */
export async function createUnlockKey(prompt: string): Promise<Uint8Array | null> {
  const key = await Crypto.getRandomBytesAsync(KEY_BYTES);
  try {
    await SecureStore.setItemAsync(UNLOCK_KEY, toBase64(key), protectedOptions(prompt));
  } catch (error) {
    logError('auth.biometric.createKey', error);
    await deleteUnlockKey();
    return null;
  }
  if (Platform.OS === 'ios') {
    const confirmed = await readUnlockKey(prompt);
    if (confirmed.status !== 'released') {
      await deleteUnlockKey();
      return null;
    }
  }
  return key;
}

/** Asks the OS to release the key; the biometric prompt shows here. */
export async function readUnlockKey(prompt: string): Promise<KeyRead> {
  let stored: string | null;
  try {
    stored = await SecureStore.getItemAsync(UNLOCK_KEY, protectedOptions(prompt));
  } catch (error) {
    logError('auth.biometric.readKey', error);
    return classifyReadError(error);
  }
  if (stored === null) return { status: 'invalidated' };
  try {
    const key = fromBase64(stored);
    return key.length === KEY_BYTES ? { status: 'released', key } : { status: 'invalidated' };
  } catch {
    return { status: 'invalidated' };
  }
}

export async function deleteUnlockKey(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(UNLOCK_KEY);
  } catch (error) {
    logError('auth.biometric.deleteKey', error);
  }
}

/**
 * The link marker, read without prompting (BUG-058). `unreadable` means
 * storage failed, which says nothing about whether a link exists, so callers
 * must not treat it as `none` and erase biometrics. A stored value that is not
 * a valid marker is `none`: it is data, not a read failure.
 */
export type LinkRead =
  { status: 'linked'; userId: string } | { status: 'none' } | { status: 'unreadable' };

export async function readLink(): Promise<LinkRead> {
  let raw: string | null;
  try {
    raw = await SecureStore.getItemAsync(LINK_KEY);
  } catch (error) {
    logError('auth.biometric.readLink', error);
    return { status: 'unreadable' };
  }
  if (raw === null) return { status: 'none' };
  try {
    const parsed: unknown = JSON.parse(raw);
    const userId = (parsed as { v?: unknown; userId?: unknown } | null)?.userId;
    return (parsed as { v?: unknown }).v === 1 && typeof userId === 'string' && userId.length > 0
      ? { status: 'linked', userId }
      : { status: 'none' };
  } catch (error) {
    logError('auth.biometric.parseLink', error);
    return { status: 'none' };
  }
}

/** The linked account id, or `null` (also when storage fails). Never prompts. */
export async function readLinkedUserId(): Promise<string | null> {
  const link = await readLink();
  return link.status === 'linked' ? link.userId : null;
}

export async function writeLink(userId: string): Promise<void> {
  await SecureStore.setItemAsync(LINK_KEY, JSON.stringify({ v: 1, userId }));
}

export async function deleteLink(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(LINK_KEY);
  } catch (error) {
    logError('auth.biometric.deleteLink', error);
  }
}
