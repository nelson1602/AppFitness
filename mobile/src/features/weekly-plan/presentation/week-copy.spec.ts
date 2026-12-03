import type { TranslationKey } from '@/shared/localization';
import { en as EN } from '@/shared/localization/resources/en';
import { es as ES } from '@/shared/localization/resources/es';

import { sessionFocusKey, sessionName } from './week-copy';

// `icoach-workout-rules@1.4.0`: 4+ days alternate upper / lower sessions, and
// their names say so instead of "Cuerpo completo".
describe('session names', () => {
  const es = (key: TranslationKey) => ES[key];
  const en = (key: TranslationKey) => EN[key];

  it('names full-body, upper and lower sessions in Spanish', () => {
    expect(sessionName('session.full_body_2', es, 'es')).toBe('Cuerpo completo 2');
    expect(sessionName('session.upper_1', es, 'es')).toBe('Tren superior 1');
    expect(sessionName('session.lower_3', es, 'es')).toBe('Tren inferior 3');
  });

  it('names them in English', () => {
    expect(sessionName('session.upper_2', en, 'en')).toBe('Upper body 2');
    expect(sessionName('session.lower_1', en, 'en')).toBe('Lower body 1');
  });

  it('maps a session key to its focus label', () => {
    expect(sessionFocusKey('session.upper_1')).toBe('workout.focus.upper');
    expect(sessionFocusKey('session.lower_2')).toBe('workout.focus.lower');
    expect(sessionFocusKey('session.full_body_1')).toBe('workout.plan.fullBody');
  });
});
