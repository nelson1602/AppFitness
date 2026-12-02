import { redirectSystemPath } from '@/app/+native-intent';

import { redirectNotificationLaunch } from './notification-launch';

const NOTIFICATION = 'expo-notifications://notifications/meal%3A2026-11-30%3ADINNER';

// ADR-P050 item 5: the notification's own URL never overrides the reminder's navigation.
describe('notification launch URL', () => {
  it('a cold start from a reminder opens the app as usual; the handler then navigates', () => {
    expect(redirectNotificationLaunch(NOTIFICATION, true)).toBe('/');
  });

  it('while the app runs, the notification URL navigates nowhere', () => {
    expect(redirectNotificationLaunch(NOTIFICATION, false)).toBeNull();
  });

  it.each([
    'appfitness://food-log?mealType=LUNCH',
    'appfitness://reminders',
    '/food-log',
    'https://example.com/reset-password',
  ])('leaves %s unchanged', (path) => {
    expect(redirectNotificationLaunch(path, false)).toBe(path);
    expect(redirectNotificationLaunch(path, true)).toBe(path);
  });

  it('is what +native-intent applies', () => {
    expect(redirectSystemPath({ path: NOTIFICATION, initial: false })).toBeNull();
    expect(redirectSystemPath({ path: '/food-log', initial: true })).toBe('/food-log');
  });
});
