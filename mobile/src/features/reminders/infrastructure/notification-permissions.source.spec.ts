/**
 * ADR-P050 item 1: reminders are local only. `expo-notifications` merges
 * Google's push-receive permission into the manifest; the app never registers
 * for push, so the Expo config blocks it.
 */
declare const __dirname: string;
declare function require(id: 'node:fs'): {
  readFileSync(file: string, encoding: 'utf8'): string;
};

const fs = require('node:fs');
const MOBILE = __dirname
  .replace(/\\/g, '/')
  .replace(/\/src\/features\/reminders\/infrastructure$/, '');

interface ExpoConfig {
  expo: { android: { blockedPermissions?: string[] } };
}

const config = JSON.parse(fs.readFileSync(`${MOBILE}/app.json`, 'utf8')) as ExpoConfig;

describe('notification permissions (ADR-P050)', () => {
  it('blocks the push-receive permission the library adds', () => {
    expect(config.expo.android.blockedPermissions).toContain(
      'com.google.android.c2dm.permission.RECEIVE',
    );
  });
});
