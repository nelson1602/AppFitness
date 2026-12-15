import { create } from 'zustand';

import {
  bindStoreToSession,
  isSessionCurrent,
  requireSessionSnapshot,
} from '@/features/authentication';
import { logError } from '@/shared/infrastructure/logging';

import { DEFAULT_REMINDER_SETTINGS, type ReminderSettings } from '../domain/reminder-plan';
import type {
  ReminderNotifier,
  ReminderPermission,
} from '../infrastructure/expo-reminder-notifier';
import {
  readReminderSettings,
  writeReminderSettings,
} from '../infrastructure/reminder-settings.repository';

/**
 * Perfil → Recordatorios (ADR-P050 items 4 and 6). Orchestration only: the
 * settings live in the repository, the schedule in the scheduler.
 *
 * Turning a switch on asks for the notification permission first (Android
 * 13+ and iOS). Denied: the switch stays off and `permission` says so, so the
 * screen can offer the system settings instead.
 */
/** The four switches (ADR-P050 item 4 and Amendment 1). */
export type ReminderSwitch = 'meals' | 'training' | 'checkIns' | 'water';
const SWITCH_FIELD = {
  meals: 'mealsEnabled',
  training: 'trainingEnabled',
  checkIns: 'checkInsEnabled',
  water: 'waterEnabled',
} as const;
type SwitchField = (typeof SWITCH_FIELD)[ReminderSwitch];

export interface ReminderSettingsState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  settings: ReminderSettings;
  permission: ReminderPermission | null;
  load: () => Promise<void>;
  /** Turns a switch on or off; on asks for permission when needed. */
  setEnabled: (kind: ReminderSwitch, enabled: boolean) => Promise<void>;
  /** Saves times or quiet hours (validated by the caller). */
  update: (change: Partial<Omit<ReminderSettings, SwitchField>>) => Promise<void>;
}

export interface ReminderSettingsDeps {
  readonly notifier: ReminderNotifier;
  /** Asks the scheduler to rebuild after a change. */
  readonly rebuild: () => void;
}

const INITIAL = {
  status: 'idle' as const,
  settings: DEFAULT_REMINDER_SETTINGS,
  permission: null,
};

export function createReminderSettingsStore(deps: ReminderSettingsDeps) {
  const store = create<ReminderSettingsState>((set, get) => {
    const save = async (next: ReminderSettings) => {
      const owner = requireSessionSnapshot();
      set({ settings: next });
      await writeReminderSettings(owner.userId, next);
      deps.rebuild();
    };

    return {
      ...INITIAL,
      load: async () => {
        set({ status: 'loading' });
        try {
          const owner = requireSessionSnapshot();
          const [settings, permission] = await Promise.all([
            readReminderSettings(owner.userId),
            deps.notifier.supported ? deps.notifier.permission() : Promise.resolve(null),
          ]);
          if (!isSessionCurrent(owner)) return;
          set({ status: 'ready', settings, permission });
        } catch (error) {
          logError('reminders.settings.load', error);
          set({ status: 'error' });
        }
      },
      setEnabled: async (kind, enabled) => {
        try {
          const field = SWITCH_FIELD[kind];
          if (enabled) {
            let permission = await deps.notifier.permission();
            if (permission !== 'granted') permission = await deps.notifier.requestPermission();
            set({ permission });
            if (permission !== 'granted') return;
          }
          await save({ ...get().settings, [field]: enabled });
        } catch (error) {
          logError('reminders.settings.toggle', error);
        }
      },
      update: async (change) => {
        try {
          await save({ ...get().settings, ...change });
        } catch (error) {
          logError('reminders.settings.update', error);
        }
      },
    };
  });
  bindStoreToSession(() => store.setState({ ...INITIAL }));
  return store;
}
