/**
 * Structural guard for the purchase runtime's start (ADR-P034 S-2, as changed
 * by Amendment A item 12): the RevenueCat SDK starts only inside the
 * subscriptions feature, lazily, once the server's paywall switch is on. The
 * root layout wires access enforcement but never starts the runtime itself,
 * so a build that carries the store key stays inert while the switch is off.
 * Rendering `_layout.tsx` would pull in the whole navigation tree, so the
 * invariant is checked from source — the same idiom as
 * `shared/presentation/route-targets.source.spec.ts`.
 */
declare const __dirname: string;
declare function require(id: 'node:fs'): {
  readFileSync(file: string, encoding: 'utf8'): string;
  readdirSync(dir: string): string[];
  statSync(path: string): { isDirectory(): boolean };
};

const fs = require('node:fs');

const SRC = `${__dirname}/../..`;
const CALLS_IT = /\binitializeSubscriptionPurchases\s*\(/;

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (fs.statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.spec\.tsx?$/.test(name) ? [path] : [];
  });
}

describe('subscription composition root', () => {
  it('the root layout wires access enforcement once and never starts the purchase runtime', () => {
    const layout = fs.readFileSync(`${SRC}/app/_layout.tsx`, 'utf8');

    expect(layout).not.toMatch(CALLS_IT);
    expect(layout.match(/\binitializeSubscriptionAccessEnforcement\s*\(/g)).toHaveLength(1);
    expect(layout).toMatch(/^initializeSubscriptionAccessEnforcement\(\);$/m);
  });

  it('is not started from any production module outside the subscriptions feature', () => {
    const callers = sourceFiles(SRC)
      .filter((path) => !path.includes('/features/subscriptions/'))
      .filter((path) => CALLS_IT.test(fs.readFileSync(path, 'utf8')));

    expect(callers).toEqual([]);
  });

  it('the feature barrel no longer offers the eager start', () => {
    const barrel = fs.readFileSync(`${SRC}/features/subscriptions/index.ts`, 'utf8');
    expect(barrel).not.toMatch(/\binitializeSubscriptionPurchases\b/);
  });
});
