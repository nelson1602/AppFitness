// Release builds need the RevenueCat key (ADR-P034 Amendment A item 10,
// FEATURE-023 S-G).
//
// Without a public RevenueCat key the app runs unregulated: every account has
// full access and the paywall never shows. That is right for development and
// e2e builds, and wrong for anything that reaches testers or the store. This
// check runs when Expo evaluates app.config.js, so an EAS build (cloud or
// `eas build --local`) of a release profile without a valid key fails before
// anything is compiled.
//
// - Only EAS builds are checked: EAS sets EAS_BUILD_PROFILE. `expo start`,
//   `expo export` (CI) and Jest never set it, so they are unaffected.
// - The `development` and `e2e` profiles are exempt (local variants that may
//   use the Test Store key, ADR-P034 S-5).
// - Every other profile (`internal`, `production`, any new one) is a release:
//   it needs the platform key with the right prefix and no Test Store key.
// - When EAS_BUILD_PLATFORM is not known yet (the CLI reading the config
//   before the build starts), one valid platform key is enough; the build
//   worker, which knows the platform, then checks that platform's key.
//
// Error messages name variables and profiles only, never key material.

const EXEMPT_PROFILES = ['development', 'e2e'];

const PLATFORM_KEYS = {
  android: { name: 'EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY', prefix: 'goog_' },
  ios: { name: 'EXPO_PUBLIC_REVENUECAT_IOS_API_KEY', prefix: 'appl_' },
};

const TEST_STORE_KEY = 'EXPO_PUBLIC_REVENUECAT_TEST_STORE_API_KEY';

function value(env, name) {
  return (env[name] || '').trim();
}

function isValidKey(env, rule) {
  const key = value(env, rule.name);
  return key.startsWith(rule.prefix) && key.length > rule.prefix.length;
}

/**
 * Returns the problems for this build's environment; an empty list passes.
 * @param {Record<string, string | undefined>} env
 * @returns {string[]}
 */
function releaseRevenueCatKeyProblems(env) {
  const profile = value(env, 'EAS_BUILD_PROFILE');
  if (profile === '' || EXEMPT_PROFILES.includes(profile)) return [];

  const problems = [];
  if (value(env, TEST_STORE_KEY) !== '') {
    problems.push(
      `${TEST_STORE_KEY} must not be set for the "${profile}" profile: Test Store purchases are simulated and never reach a release build.`,
    );
  }

  const platform = value(env, 'EAS_BUILD_PLATFORM');
  const rules = PLATFORM_KEYS[platform] ? [PLATFORM_KEYS[platform]] : Object.values(PLATFORM_KEYS);
  // A key that is set must be well formed, whichever platform builds.
  for (const rule of Object.values(PLATFORM_KEYS)) {
    if (value(env, rule.name) !== '' && !isValidKey(env, rule)) {
      problems.push(`${rule.name} must be a public RevenueCat key starting with "${rule.prefix}".`);
    }
  }
  if (!rules.some((rule) => isValidKey(env, rule))) {
    const names = rules.map((rule) => rule.name).join(' or ');
    problems.push(
      `The "${profile}" profile is a release build and needs ${names}; without it the app would ship with no paywall.`,
    );
  }
  return problems;
}

/**
 * Throws when this build is a release without a valid RevenueCat key.
 * @param {Record<string, string | undefined>} env
 */
function assertReleaseRevenueCatKey(env) {
  const problems = releaseRevenueCatKeyProblems(env);
  if (problems.length > 0) {
    throw new Error(
      `RevenueCat release check failed (ADR-P034 Amendment A item 10):\n- ${problems.join('\n- ')}\nSet the key as an EAS environment variable for this profile's environment.`,
    );
  }
}

module.exports = { assertReleaseRevenueCatKey, releaseRevenueCatKeyProblems };
