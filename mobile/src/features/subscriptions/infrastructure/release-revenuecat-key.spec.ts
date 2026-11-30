/**
 * Release builds need the RevenueCat key (ADR-P034 Amendment A item 10,
 * FEATURE-023 S-G). `mobile/scripts/check-release-revenuecat-key.js` runs when
 * Expo evaluates `app.config.js`; this spec covers its rules and proves the
 * config really calls it.
 *
 * The CommonJS script is loaded with `require`, as `native-abis.spec.ts` does;
 * the project ships no Node types, so the sliver used here is declared locally.
 */

type Env = Record<string, string | undefined>;

interface ReleaseKeyCheck {
  releaseRevenueCatKeyProblems(env: Env): string[];
  assertReleaseRevenueCatKey(env: Env): void;
}

type AppConfigFactory = (input: { config: Record<string, unknown> }) => Record<string, unknown>;

declare const process: { env: Env };
declare function require(id: string): unknown;

const check = require('../../../../scripts/check-release-revenuecat-key') as ReleaseKeyCheck;

const ANDROID = 'EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY';
const IOS = 'EXPO_PUBLIC_REVENUECAT_IOS_API_KEY';
const TEST_STORE = 'EXPO_PUBLIC_REVENUECAT_TEST_STORE_API_KEY';
const GOOD_ANDROID = 'goog_PublicKey123';
const GOOD_IOS = 'appl_PublicKey123';

describe('release RevenueCat key check (rules)', () => {
  it.each([
    ['outside an EAS build (expo start, expo export, CI)', {}],
    ['the development profile', { EAS_BUILD_PROFILE: 'development' }],
    ['the e2e profile', { EAS_BUILD_PROFILE: 'e2e' }],
    [
      'the development profile with a Test Store key',
      { EAS_BUILD_PROFILE: 'development', [TEST_STORE]: 'test_abc' },
    ],
  ])('lets %s through without a key', (_label, env: Env) => {
    expect(check.releaseRevenueCatKeyProblems(env)).toEqual([]);
  });

  it.each(['internal', 'production', 'some-new-profile'])(
    'fails the %s profile without a key',
    (profile) => {
      const problems = check.releaseRevenueCatKeyProblems({
        EAS_BUILD_PROFILE: profile,
        EAS_BUILD_PLATFORM: 'android',
      });
      expect(problems).toHaveLength(1);
      expect(problems[0]).toContain(ANDROID);
      expect(problems[0]).toContain(profile);
    },
  );

  it('passes a release with the platform key', () => {
    expect(
      check.releaseRevenueCatKeyProblems({
        EAS_BUILD_PROFILE: 'production',
        EAS_BUILD_PLATFORM: 'android',
        [ANDROID]: ` ${GOOD_ANDROID} `,
      }),
    ).toEqual([]);
    expect(
      check.releaseRevenueCatKeyProblems({
        EAS_BUILD_PROFILE: 'production',
        EAS_BUILD_PLATFORM: 'ios',
        [IOS]: GOOD_IOS,
      }),
    ).toEqual([]);
  });

  it("never accepts the other platform's key", () => {
    expect(
      check.releaseRevenueCatKeyProblems({
        EAS_BUILD_PROFILE: 'production',
        EAS_BUILD_PLATFORM: 'ios',
        [ANDROID]: GOOD_ANDROID,
      }),
    ).toEqual([expect.stringContaining(IOS)]);
  });

  it('accepts either platform key while the platform is not known yet', () => {
    expect(
      check.releaseRevenueCatKeyProblems({
        EAS_BUILD_PROFILE: 'internal',
        [ANDROID]: GOOD_ANDROID,
      }),
    ).toEqual([]);
    expect(check.releaseRevenueCatKeyProblems({ EAS_BUILD_PROFILE: 'internal' })).toEqual([
      expect.stringContaining(`${ANDROID} or ${IOS}`),
    ]);
  });

  it.each([
    ['a wrong prefix', 'sk_secretKey'],
    ['the bare prefix', 'goog_'],
    ['a Test Store key in the platform slot', 'test_abc'],
  ])('fails a release with %s', (_label, key) => {
    const problems = check.releaseRevenueCatKeyProblems({
      EAS_BUILD_PROFILE: 'production',
      EAS_BUILD_PLATFORM: 'android',
      [ANDROID]: key,
    });
    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringContaining(`${ANDROID} must be a public RevenueCat key`),
      ]),
    );
  });

  it('fails a release that carries a Test Store key, even beside a valid key', () => {
    expect(
      check.releaseRevenueCatKeyProblems({
        EAS_BUILD_PROFILE: 'production',
        EAS_BUILD_PLATFORM: 'android',
        [ANDROID]: GOOD_ANDROID,
        [TEST_STORE]: 'test_abc',
      }),
    ).toEqual([expect.stringContaining(TEST_STORE)]);
  });

  it('never puts key material in the error', () => {
    const run = () =>
      check.assertReleaseRevenueCatKey({
        EAS_BUILD_PROFILE: 'production',
        EAS_BUILD_PLATFORM: 'android',
        [ANDROID]: 'sk_DoNotPrintMe123',
        [TEST_STORE]: 'test_DoNotPrintMeEither',
      });
    expect(run).toThrow(/RevenueCat release check failed/);
    // It throws, but never with the values themselves in the message.
    expect(run).not.toThrow(/DoNotPrintMe/);
  });
});

describe('app.config.js runs the check', () => {
  const NAMES = [
    'EAS_BUILD_PROFILE',
    'EAS_BUILD_PLATFORM',
    'EAS_BUILD_RUNNER',
    'APP_VARIANT',
    'EXPO_PUBLIC_APP_VARIANT',
    ANDROID,
    IOS,
    TEST_STORE,
  ];
  let saved: Env;

  beforeEach(() => {
    saved = Object.fromEntries(NAMES.map((name) => [name, process.env[name]]));
    for (const name of NAMES) delete process.env[name];
  });
  afterEach(() => {
    for (const name of NAMES) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
  });

  const loadConfig = (): AppConfigFactory => {
    let factory!: AppConfigFactory;
    jest.isolateModules(() => {
      factory = require('../../../../app.config.js') as AppConfigFactory;
    });
    return factory;
  };

  it('refuses a production EAS build without the key', () => {
    process.env.EAS_BUILD_PROFILE = 'production';
    process.env.EAS_BUILD_PLATFORM = 'android';
    expect(loadConfig).toThrow(/RevenueCat release check failed/);
  });

  it('loads for a production EAS build with the key, and outside EAS', () => {
    process.env.EAS_BUILD_PROFILE = 'production';
    process.env.EAS_BUILD_PLATFORM = 'android';
    process.env[ANDROID] = GOOD_ANDROID;
    expect(typeof loadConfig()).toBe('function');

    delete process.env.EAS_BUILD_PROFILE;
    delete process.env[ANDROID];
    expect(typeof loadConfig()).toBe('function');
  });
});
