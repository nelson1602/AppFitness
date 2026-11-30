import type { AuthUser, Session } from '../domain/session.types';

/**
 * ADR-P036 Amendment A — biometrics unlock a hardware-protected key that seals
 * the stored session. Every case loads a fresh session manager, so the
 * in-memory key, status and generation never leak between tests.
 */

jest.mock('../../../shared/infrastructure/database', () => ({ wipeDatabase: jest.fn() }));
jest.mock('../../../shared/infrastructure/logging', () => ({ logError: jest.fn() }));
jest.mock('../infrastructure/auth-api', () => ({
  ...jest.requireActual('../infrastructure/auth-api'),
  login: jest.fn(),
  register: jest.fn(),
  refresh: jest.fn(),
  logout: jest.fn(),
  deleteAccount: jest.fn(),
  resetPassword: jest.fn(),
  me: jest.fn(),
}));
jest.mock('../infrastructure/session-storage', () => ({
  saveSession: jest.fn().mockResolvedValue(undefined),
  loadSession: jest.fn().mockResolvedValue(null),
  clearSession: jest.fn().mockResolvedValue(undefined),
  probeSealedSession: jest.fn().mockResolvedValue('absent'),
  loadSealedSession: jest.fn().mockResolvedValue(null),
  saveSealedSession: jest.fn().mockResolvedValue(undefined),
  deleteSealedSession: jest.fn().mockResolvedValue(undefined),
  deletePlaintextSession: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../infrastructure/biometric-vault', () => ({
  createUnlockKey: jest.fn().mockResolvedValue(null),
  readUnlockKey: jest.fn().mockResolvedValue({ status: 'invalidated' }),
  deleteUnlockKey: jest.fn().mockResolvedValue(undefined),
  readLink: jest.fn().mockResolvedValue({ status: 'none' }),
  readLinkedUserId: jest.fn().mockResolvedValue(null),
  writeLink: jest.fn().mockResolvedValue(undefined),
  deleteLink: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../infrastructure/local-user.repository', () => ({ ensureLocalUser: jest.fn() }));

const user: AuthUser = {
  id: 'user-1',
  email: 'demo@appfitness.local',
  username: 'demo',
  role: 'USER',
  phone: null,
  avatarUrl: null,
};
const stored: Session = { accessToken: 'old-access', refreshToken: 'old-refresh', user };
const rotated = { accessToken: 'new-access', refreshToken: 'new-refresh' };
const KEY = new Uint8Array(32).fill(7);
const PROMPT = 'Unlock AppFitnessRD';

type Manager = typeof import('./session-manager');
type Storage = jest.Mocked<typeof import('../infrastructure/session-storage')>;
type Vault = jest.Mocked<typeof import('../infrastructure/biometric-vault')>;
type Api = jest.Mocked<typeof import('../infrastructure/auth-api')>;

/**
 * A fresh registry per test, so the manager's module state (status, in-memory
 * key, failure count) starts clean. `require` is the repo's precedent for
 * isolated loading (see session-storage.web.spec.ts); dynamic `import()` needs
 * VM modules, which this Jest setup does not enable.
 */
function loadModules(): { manager: Manager; storage: Storage; vault: Vault; api: Api } {
  let loaded!: { manager: Manager; storage: Storage; vault: Vault; api: Api };
  jest.isolateModules(() => {
    /* eslint-disable @typescript-eslint/no-require-imports */
    loaded = {
      manager: require('./session-manager'),
      storage: require('../infrastructure/session-storage'),
      vault: require('../infrastructure/biometric-vault'),
      api: require('../infrastructure/auth-api'),
    };
    /* eslint-enable @typescript-eslint/no-require-imports */
  });
  return loaded;
}

async function load() {
  return loadModules();
}

/** A launch on a linked device: link marker plus sealed session present. */
async function lockedLaunch() {
  const env = await load();
  env.vault.readLink.mockResolvedValue({ status: 'linked', userId: user.id });
  env.vault.readLinkedUserId.mockResolvedValue(user.id);
  env.storage.probeSealedSession.mockResolvedValue('present');
  await env.manager.restoreSession();
  return env;
}

function expectBiometricsKept(env: { storage: Storage; vault: Vault }) {
  expect(env.vault.deleteUnlockKey).not.toHaveBeenCalled();
  expect(env.vault.deleteLink).not.toHaveBeenCalled();
  expect(env.storage.deleteSealedSession).not.toHaveBeenCalled();
  expect(env.storage.clearSession).not.toHaveBeenCalled();
}

type LinkState = 'linked' | 'none' | 'unreadable';
const linkRead = (state: LinkState) =>
  state === 'linked' ? { status: 'linked' as const, userId: user.id } : { status: state };

/** A password sign-in, so a session is authenticated in plaintext. */
async function signedIn() {
  const env = await load();
  env.api.login.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1', user });
  await env.manager.signIn({ email: user.email, password: 'password12345' });
  return env;
}

function expectBiometricsForgotten(env: { storage: Storage; vault: Vault }) {
  expect(env.vault.deleteUnlockKey).toHaveBeenCalled();
  expect(env.vault.deleteLink).toHaveBeenCalled();
  expect(env.storage.deleteSealedSession).toHaveBeenCalled();
}

describe('biometric session (ADR-P036 Amendment A)', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  describe('launch', () => {
    it('locks a linked device without reading the session or touching the network', async () => {
      const env = await lockedLaunch();

      expect(env.manager.getStatus()).toBe('locked');
      expect(env.manager.getSession()).toBeNull();
      expect(env.storage.loadSession).not.toHaveBeenCalled();
      expect(env.api.refresh).not.toHaveBeenCalled();
      expect(env.vault.readUnlockKey).not.toHaveBeenCalled();
    });

    // Review of PR #233: a crash between the sealed write and the plaintext
    // delete must not leave the plaintext session on disk while locked.
    it('removes any plaintext session left beside the sealed one, before locking', async () => {
      const env = await lockedLaunch();

      expect(env.storage.deletePlaintextSession).toHaveBeenCalledTimes(1);
      expect(env.manager.getStatus()).toBe('locked');
    });

    it.each([
      ['a link marker without a sealed session', 'linked', 'absent'],
      ['a sealed session without a link marker', 'none', 'present'],
    ] as const)(
      'fails closed on %s and restores the plaintext path',
      async (_case, link, sealed) => {
        const env = await load();
        env.vault.readLink.mockResolvedValue(linkRead(link));
        env.storage.probeSealedSession.mockResolvedValue(sealed);
        await env.manager.restoreSession();

        expectBiometricsForgotten(env);
        expect(env.storage.loadSession).toHaveBeenCalled();
        expect(env.manager.getStatus()).toBe('unauthenticated');
      },
    );

    // BUG-058: a failed SecureStore read is not a half state and never
    // erases biometrics.
    it.each([
      ['the link cannot be read beside a sealed session', 'unreadable', 'present'],
      ['the sealed session cannot be read beside a link', 'linked', 'unreadable'],
    ] as const)('locks, erasing nothing, when %s', async (_case, link, sealed) => {
      const env = await load();
      env.vault.readLink.mockResolvedValue(linkRead(link));
      env.storage.probeSealedSession.mockResolvedValue(sealed);
      await env.manager.restoreSession();

      expect(env.manager.getStatus()).toBe('locked');
      expectBiometricsKept(env);
      // With one half unknown the plaintext copy may be the only one: kept.
      expect(env.storage.deletePlaintextSession).not.toHaveBeenCalled();
      expect(env.storage.loadSession).not.toHaveBeenCalled();
    });

    it.each([
      ['both reads fail', 'unreadable', 'unreadable'],
      ['the link cannot be read and no sealed session is stored', 'unreadable', 'absent'],
      ['no link is stored and the sealed session cannot be read', 'none', 'unreadable'],
    ] as const)(
      'runs the ordinary restore, erasing nothing, when %s',
      async (_case, link, sealed) => {
        const env = await load();
        env.vault.readLink.mockResolvedValue(linkRead(link));
        env.storage.probeSealedSession.mockResolvedValue(sealed);
        env.storage.loadSession.mockResolvedValue(stored);
        env.api.refresh.mockResolvedValue(rotated);
        await env.manager.restoreSession();

        expectBiometricsKept(env);
        expect(env.storage.loadSession).toHaveBeenCalled();
        expect(env.manager.getStatus()).toBe('authenticated');
      },
    );
  });

  describe('unlock', () => {
    it('releases the key with the prompt, opens the sealed session and re-seals the rotation', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.storage.loadSealedSession.mockResolvedValue(stored);
      env.api.refresh.mockResolvedValue(rotated);

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('unlocked');

      expect(env.vault.readUnlockKey).toHaveBeenCalledWith(PROMPT);
      expect(env.storage.loadSealedSession).toHaveBeenCalledWith(KEY, user.id);
      expect(env.storage.saveSealedSession).toHaveBeenCalledWith({ ...rotated, user }, KEY);
      expect(env.storage.saveSession).not.toHaveBeenCalled();
      expect(env.manager.getStatus()).toBe('authenticated');
    });

    it('keeps re-sealing later rotations without another prompt', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.storage.loadSealedSession.mockResolvedValue(stored);
      env.api.refresh.mockResolvedValue(rotated);
      await env.manager.unlockWithBiometrics(PROMPT);

      env.api.refresh.mockResolvedValue({ accessToken: 'a3', refreshToken: 'r3' });
      await env.manager.refreshTokens();

      expect(env.vault.readUnlockKey).toHaveBeenCalledTimes(1);
      expect(env.storage.saveSealedSession).toHaveBeenLastCalledWith(
        { accessToken: 'a3', refreshToken: 'r3', user },
        KEY,
      );
    });

    it('opens offline with the sealed session and writes nothing', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.storage.loadSealedSession.mockResolvedValue(stored);
      env.api.refresh.mockRejectedValue(new TypeError('Network request failed'));

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('unlocked');
      expect(env.manager.getSession()).toEqual(stored);
      expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
    });

    it('fails safe to password when the server rejects the session', async () => {
      const env = await lockedLaunch();
      // The isolated registry's class, so the manager's instanceof check matches.
      const { AuthApiError } = env.api;
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.storage.loadSealedSession.mockResolvedValue(stored);
      env.api.refresh.mockRejectedValue(new AuthApiError(401, 'unauthorized'));

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('reset');
      expect(env.storage.clearSession).toHaveBeenCalled();
      expectBiometricsForgotten(env);
      expect(env.manager.getStatus()).toBe('unauthenticated');
    });

    it.each([
      ['the key was invalidated (enrolment changed)', { status: 'invalidated' as const }, null],
      ['the sealed session will not open', { status: 'released' as const, key: KEY }, null],
    ])('fails safe to password when %s', async (_case, read, sealed) => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue(read);
      env.storage.loadSealedSession.mockResolvedValue(sealed);

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('reset');
      expect(env.storage.clearSession).toHaveBeenCalled();
      expectBiometricsForgotten(env);
      expect(env.manager.getStatus()).toBe('unauthenticated');
      expect(env.api.refresh).not.toHaveBeenCalled();
    });

    // Review of PR #233: the sealed session is bound to the link.
    it('fails safe to password when the sealed session belongs to another account', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.storage.loadSealedSession.mockResolvedValue({
        ...stored,
        user: { ...user, id: 'user-2' },
      });

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('reset');
      expect(env.storage.loadSealedSession).toHaveBeenCalledWith(KEY, user.id);
      expectBiometricsForgotten(env);
      expect(env.manager.getSession()).toBeNull();
      expect(env.api.refresh).not.toHaveBeenCalled();
    });

    it('fails safe to password when the link is gone by the time the key is released', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.vault.readLink.mockResolvedValue({ status: 'none' });

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('reset');
      expect(env.storage.loadSealedSession).not.toHaveBeenCalled();
      expect(env.manager.getStatus()).toBe('unauthenticated');
    });

    // BUG-058 / ADR-P036 Amendment C (owner, 2026-11-30): five failures send
    // the person to the password form; biometrics stay linked.
    it('stays locked after a cancel, and pauses on the fifth failure without erasing', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'failed' });

      for (let attempt = 1; attempt <= 4; attempt += 1) {
        await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('cancelled');
        expect(env.manager.getStatus()).toBe('locked');
      }

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('password');
      expectBiometricsKept(env);
      expect(env.manager.getStatus()).toBe('locked');

      // Paused for the launch: no sixth prompt.
      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('password');
      expect(env.vault.readUnlockKey).toHaveBeenCalledTimes(5);
    });

    it('pauses at once on an OS lockout, erasing nothing', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'lockout' });

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('password');
      expectBiometricsKept(env);
      expect(env.manager.getStatus()).toBe('locked');
      expect(env.api.refresh).not.toHaveBeenCalled();

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('password');
      expect(env.vault.readUnlockKey).toHaveBeenCalledTimes(1);
    });

    // Amendment C5 (owner option 1): the password gets in, and biometrics stay
    // for the next launch with the old sealed session.
    it('lets the password in after a lockout and keeps biometrics for the next launch', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'lockout' });
      await env.manager.unlockWithBiometrics(PROMPT);
      env.api.login.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1', user });

      await expect(
        env.manager.signIn({ email: user.email, password: 'password12345' }),
      ).resolves.toMatchObject({ status: 'authenticated' });
      expect(env.manager.getStatus()).toBe('authenticated');
      expectBiometricsKept(env);
      // The new session is never written, in either form.
      expect(env.storage.saveSession).not.toHaveBeenCalled();
      expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
      await expect(env.manager.isBiometricLinked()).resolves.toBe(true);
    });

    // BUG-058: a failed read of the link is one failed attempt, not a reset.
    it('counts an unreadable link as a failed attempt and erases nothing', async () => {
      const env = await lockedLaunch();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });
      env.vault.readLink.mockResolvedValue({ status: 'unreadable' });

      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('cancelled');
      expectBiometricsKept(env);
      expect(env.storage.loadSealedSession).not.toHaveBeenCalled();
      expect(env.manager.getStatus()).toBe('locked');
    });

    it('does nothing unless the session is locked', async () => {
      const env = await signedIn();
      await expect(env.manager.unlockWithBiometrics(PROMPT)).resolves.toBe('superseded');
      expect(env.vault.readUnlockKey).not.toHaveBeenCalled();
    });

    it('loses to a password sign-in that starts while the prompt is open', async () => {
      const env = await lockedLaunch();
      let release: (value: { status: 'released'; key: Uint8Array }) => void = () => {};
      env.vault.readUnlockKey.mockReturnValue(new Promise((resolve) => (release = resolve)));
      env.api.login.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1', user });

      const unlocking = env.manager.unlockWithBiometrics(PROMPT);
      await env.manager.signIn({ email: user.email, password: 'password12345' });
      release({ status: 'released', key: KEY });

      await expect(unlocking).resolves.toBe('superseded');
      expect(env.storage.loadSealedSession).not.toHaveBeenCalled();
      expect(env.manager.getSession()?.accessToken).toBe('a1');
      // The password session is plaintext: the stale key was never adopted.
      env.api.refresh.mockResolvedValue(rotated);
      await env.manager.refreshTokens();
      expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
    });
  });

  describe('link', () => {
    it('creates the protected key, records the link and re-stores the session sealed', async () => {
      const env = await signedIn();
      env.vault.createUnlockKey.mockResolvedValue(KEY);

      await expect(env.manager.linkBiometrics(PROMPT)).resolves.toBe('linked');

      expect(env.vault.createUnlockKey).toHaveBeenCalledWith(PROMPT);
      expect(env.vault.writeLink).toHaveBeenCalledWith(user.id);
      expect(env.storage.saveSealedSession).toHaveBeenCalledWith(
        { accessToken: 'a1', refreshToken: 'r1', user },
        KEY,
      );
    });

    it('never stores, seals or sends the password (v10 security review)', async () => {
      const env = await signedIn();
      env.vault.createUnlockKey.mockResolvedValue(KEY);
      await env.manager.linkBiometrics(PROMPT);

      // Every value handed to storage, the vault or the API after the
      // password sign-in itself: none may carry the password.
      const handedOver = [
        ...env.storage.saveSession.mock.calls,
        ...env.storage.saveSealedSession.mock.calls,
        ...env.vault.writeLink.mock.calls,
        ...env.vault.createUnlockKey.mock.calls,
        ...env.api.refresh.mock.calls,
        ...env.api.logout.mock.calls,
      ];
      expect(JSON.stringify(handedOver)).not.toContain('password12345');
      expect(env.api.login).toHaveBeenCalledTimes(1);
    });

    it('writes nothing when the person does not authenticate', async () => {
      const env = await signedIn();
      env.vault.createUnlockKey.mockResolvedValue(null);

      await expect(env.manager.linkBiometrics(PROMPT)).resolves.toBe('cancelled');
      expect(env.vault.writeLink).not.toHaveBeenCalled();
      expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
    });

    it('restores the plaintext session and removes every artefact if sealing fails', async () => {
      const env = await signedIn();
      env.vault.createUnlockKey.mockResolvedValue(KEY);
      env.storage.saveSealedSession.mockRejectedValue(new Error('keystore full'));
      env.storage.saveSession.mockClear();

      await expect(env.manager.linkBiometrics(PROMPT)).resolves.toBe('failed');
      expect(env.storage.saveSession).toHaveBeenCalledWith({
        accessToken: 'a1',
        refreshToken: 'r1',
        user,
      });
      expectBiometricsForgotten(env);
      expect(env.manager.getStatus()).toBe('authenticated');
    });

    it('cannot link while signed out', async () => {
      const env = await load();
      await expect(env.manager.linkBiometrics(PROMPT)).resolves.toBe('superseded');
      expect(env.vault.createUnlockKey).not.toHaveBeenCalled();
    });

    it('reports the link only for the signed-in account', async () => {
      const env = await signedIn();
      env.vault.readLinkedUserId.mockResolvedValue(user.id);
      await expect(env.manager.isBiometricLinked()).resolves.toBe(true);
      env.vault.readLinkedUserId.mockResolvedValue('someone-else');
      await expect(env.manager.isBiometricLinked()).resolves.toBe(false);
    });
  });

  describe('unlink and exits', () => {
    async function linked() {
      const env = await signedIn();
      env.vault.createUnlockKey.mockResolvedValue(KEY);
      await env.manager.linkBiometrics(PROMPT);
      jest.clearAllMocks();
      return env;
    }

    it('asks for biometrics, then returns the session to plaintext', async () => {
      const env = await linked();
      env.vault.readUnlockKey.mockResolvedValue({ status: 'released', key: KEY });

      await expect(env.manager.unlinkBiometrics(PROMPT)).resolves.toBe('unlinked');
      expect(env.vault.readUnlockKey).toHaveBeenCalledWith(PROMPT);
      expect(env.storage.saveSession).toHaveBeenCalled();
      expectBiometricsForgotten(env);

      env.api.refresh.mockResolvedValue(rotated);
      await env.manager.refreshTokens();
      expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
    });

    it.each([
      ['cancels', { status: 'failed' as const }],
      ['is locked out', { status: 'lockout' as const }],
    ])('keeps biometrics when the person %s turning them off', async (_case, read) => {
      const env = await linked();
      env.vault.readUnlockKey.mockResolvedValue(read);

      await expect(env.manager.unlinkBiometrics(PROMPT)).resolves.toBe('cancelled');
      expect(env.vault.deleteLink).not.toHaveBeenCalled();
    });

    // BUG-058: re-reading the user must not leave the session in plaintext.
    it('re-reading the user keeps the session sealed while linked', async () => {
      const env = await linked();
      const renamed = { ...user, username: 'renamed' };
      env.api.me.mockResolvedValue(renamed);

      await expect(env.manager.refreshUser()).resolves.toEqual(renamed);
      expect(env.storage.saveSealedSession).toHaveBeenCalledWith(
        { accessToken: 'a1', refreshToken: 'r1', user: renamed },
        KEY,
      );
      expect(env.storage.saveSession).not.toHaveBeenCalled();
    });

    it('sign-out revokes the session and forgets biometrics (owner Option A)', async () => {
      const env = await linked();
      env.api.logout.mockResolvedValue(undefined);

      await env.manager.signOut();
      expect(env.api.logout).toHaveBeenCalledWith('r1');
      expect(env.storage.clearSession).toHaveBeenCalled();
      expectBiometricsForgotten(env);
      expect(env.manager.getStatus()).toBe('unauthenticated');
    });

    it('account deletion forgets biometrics', async () => {
      const env = await linked();
      env.api.refresh.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1' });
      env.api.deleteAccount.mockResolvedValue(undefined);

      await env.manager.deleteAccount('password12345');
      expectBiometricsForgotten(env);
    });

    // Amendment C5 (owner option 1, 2026-11-30).
    describe('password sign-in on the locked screen', () => {
      async function keptSignIn() {
        const env = await lockedLaunch();
        env.api.login.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1', user });
        await env.manager.signIn({ email: user.email, password: 'password12345' });
        return env;
      }

      it('keeps the link, the key and the old sealed session; the new session stays in memory', async () => {
        const env = await keptSignIn();

        expectBiometricsKept(env);
        expect(env.storage.saveSession).not.toHaveBeenCalled();
        expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
        expect(env.manager.getSession()?.accessToken).toBe('a1');
        expect(env.manager.getStatus()).toBe('authenticated');
      });

      it('writes nothing on later rotations or user re-reads', async () => {
        const env = await keptSignIn();
        env.api.refresh.mockResolvedValue(rotated);
        await env.manager.refreshTokens();
        env.api.me.mockResolvedValue({ ...user, username: 'renamed' });
        await env.manager.refreshUser();

        expect(env.manager.getSession()?.accessToken).toBe('new-access');
        expect(env.storage.saveSession).not.toHaveBeenCalled();
        expect(env.storage.saveSealedSession).not.toHaveBeenCalled();
        expectBiometricsKept(env);
      });

      it('locks again on the next launch, so biometrics open the old sealed session', async () => {
        await keptSignIn();
        const next = await lockedLaunch();
        expect(next.manager.getStatus()).toBe('locked');
      });

      it('turns biometrics off without a prompt (the password confirmed the person)', async () => {
        const env = await keptSignIn();

        await expect(env.manager.unlinkBiometrics(PROMPT)).resolves.toBe('unlinked');
        expect(env.vault.readUnlockKey).not.toHaveBeenCalled();
        expect(env.storage.saveSession).toHaveBeenCalledWith({
          accessToken: 'a1',
          refreshToken: 'r1',
          user,
        });
        expectBiometricsForgotten(env);

        // Back to the ordinary plaintext path.
        env.api.refresh.mockResolvedValue(rotated);
        await env.manager.refreshTokens();
        expect(env.storage.saveSession).toHaveBeenLastCalledWith({ ...rotated, user });
      });

      it('sign-out still forgets everything', async () => {
        const env = await keptSignIn();
        env.api.logout.mockResolvedValue(undefined);

        await env.manager.signOut();
        expectBiometricsForgotten(env);
        expect(env.manager.getStatus()).toBe('unauthenticated');
      });

      it('keeps the link when it cannot be read', async () => {
        const env = await lockedLaunch();
        env.vault.readLink.mockResolvedValue({ status: 'unreadable' });
        env.api.login.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1', user });

        await env.manager.signIn({ email: user.email, password: 'password12345' });
        expectBiometricsKept(env);
        expect(env.storage.saveSession).not.toHaveBeenCalled();
      });

      it.each([
        ['another account', { status: 'linked' as const, userId: 'user-2' }],
        ['no link', { status: 'none' as const }],
      ])('replaces the link (A5) when it names %s', async (_case, link) => {
        const env = await lockedLaunch();
        env.vault.readLink.mockResolvedValue(link);
        env.api.login.mockResolvedValue({ accessToken: 'a1', refreshToken: 'r1', user });

        await env.manager.signIn({ email: user.email, password: 'password12345' });
        expectBiometricsForgotten(env);
        expect(env.storage.saveSession).toHaveBeenCalled();
      });
    });

    it('a password sign-in while not locked replaces any old link (A5)', async () => {
      const env = await signedIn();

      expectBiometricsForgotten(env);
      expect(env.storage.saveSession).toHaveBeenCalled();
      expect(env.vault.readLink).not.toHaveBeenCalled();
    });

    it('a password reset on a locked device forgets biometrics', async () => {
      const env = await lockedLaunch();
      env.api.resetPassword.mockResolvedValue(undefined);

      await env.manager.resetPassword({ token: 't', password: 'new-password-123' });
      expectBiometricsForgotten(env);
      expect(env.manager.getStatus()).toBe('unauthenticated');
    });

    it('never logs the key', async () => {
      const env = await linked();
      env.storage.saveSealedSession.mockRejectedValue(new Error('boom'));
      env.api.refresh.mockResolvedValue(rotated);
      await env.manager.refreshTokens().catch(() => null);

      const { logError } = jest.requireMock('../../../shared/infrastructure/logging');
      for (const call of (logError as jest.Mock).mock.calls) {
        expect(call.some((arg: unknown) => arg instanceof Uint8Array)).toBe(false);
      }
    });
  });
});
