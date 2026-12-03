import {
  GLASS_ML,
  goalGlasses,
  mlToGlasses,
  suggestedGlasses,
  waterGoal,
  waterProgress,
} from './water';

// Owner request 2026-12-03 (ADR-P048 amendment 3): water in glasses.
describe('suggested glasses', () => {
  it('suggests 8 glasses for men, 7 for women, 8 when sex is not given', () => {
    expect(suggestedGlasses('MALE', false)).toBe(8);
    expect(suggestedGlasses('FEMALE', false)).toBe(7);
    expect(suggestedGlasses('OTHER', false)).toBe(8);
    expect(suggestedGlasses('UNDISCLOSED', false)).toBe(8);
    expect(suggestedGlasses(null, false)).toBe(8);
  });

  it('adds 2 glasses on a training day', () => {
    expect(suggestedGlasses('MALE', true)).toBe(10);
    expect(suggestedGlasses('FEMALE', true)).toBe(9);
    expect(suggestedGlasses(null, true)).toBe(10);
  });
});

describe('the goal in effect', () => {
  it('is the suggestion in ml when the person set none', () => {
    expect(GLASS_ML).toBe(250);
    expect(waterGoal(null, 'MALE', false)).toEqual({ ml: 2000, suggested: true });
    expect(waterGoal(null, 'FEMALE', true)).toEqual({ ml: 2250, suggested: true });
  });

  it("is the person's own goal when set, training day or not", () => {
    expect(waterGoal(3000, 'FEMALE', false)).toEqual({ ml: 3000, suggested: false });
    expect(waterGoal(3000, 'FEMALE', true)).toEqual({ ml: 3000, suggested: false });
  });
});

describe('display helpers', () => {
  it('shows ml as glasses to the nearest half glass', () => {
    expect(mlToGlasses(750)).toBe(3);
    expect(mlToGlasses(800)).toBe(3);
    expect(mlToGlasses(900)).toBe(3.5);
    expect(mlToGlasses(0)).toBe(0);
    expect(mlToGlasses(-100)).toBe(0);
  });

  it('keeps a stored goal within the stepper range of 4–20 glasses', () => {
    expect(goalGlasses(2000)).toBe(8);
    expect(goalGlasses(2100)).toBe(8);
    expect(goalGlasses(500)).toBe(4);
    expect(goalGlasses(6000)).toBe(20);
  });

  it('measures progress toward the goal, never above 1', () => {
    expect(waterProgress(1000, 2000)).toBe(0.5);
    expect(waterProgress(3000, 2000)).toBe(1);
    expect(waterProgress(500, 0)).toBe(0);
  });
});
