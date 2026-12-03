import {
  GLASS_ML,
  goalInUnit,
  goalToMl,
  mlToUnit,
  parseAmount,
  quickAddAmount,
  quickAddMl,
  suggestedGlasses,
  unitToMl,
  WATER_RULE_VERSION,
  waterGoal,
  waterProgress,
} from './water';

// ADR-P048 amendment 3: water stored in ml, read and typed in the person's unit.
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

  it('is versioned', () => {
    expect(WATER_RULE_VERSION).toBe('water@1.1.0');
  });
});

describe('the goal in effect', () => {
  it('is the suggestion in ml when the person set none', () => {
    expect(GLASS_ML).toBe(250);
    expect(waterGoal(null, 'MALE', false)).toEqual({ ml: 2000, suggested: true });
    expect(waterGoal(null, 'FEMALE', true)).toEqual({ ml: 2250, suggested: true });
  });

  it("is the person's own goal (ml) whatever the day", () => {
    expect(waterGoal(3000, 'FEMALE', true)).toEqual({ ml: 3000, suggested: false });
    expect(waterGoal(1500, 'MALE', false)).toEqual({ ml: 1500, suggested: false });
  });

  it('is identical for identical inputs (deterministic)', () => {
    expect(waterGoal(null, 'MALE', true)).toEqual(waterGoal(null, 'MALE', true));
  });
});

describe('units', () => {
  it('reads ml in each unit: whole ml, glasses and oz to the nearest half', () => {
    expect(mlToUnit(750, 'GLASS')).toBe(3);
    expect(mlToUnit(875, 'GLASS')).toBe(3.5);
    expect(mlToUnit(800, 'GLASS')).toBe(3); // 3.2 → 3
    expect(mlToUnit(237, 'ML')).toBe(237);
    expect(mlToUnit(237, 'OZ')).toBe(8);
    expect(mlToUnit(250, 'OZ')).toBe(8.5);
    expect(mlToUnit(2000, 'OZ')).toBe(67.5);
    expect(mlToUnit(-50, 'ML')).toBe(0);
  });

  it('stores amounts in whole ml', () => {
    expect(unitToMl(1, 'GLASS')).toBe(250);
    expect(unitToMl(1.5, 'GLASS')).toBe(375);
    expect(unitToMl(8, 'OZ')).toBe(237);
    expect(unitToMl(12, 'OZ')).toBe(355);
    expect(unitToMl(330, 'ML')).toBe(330);
  });

  it('quick buttons follow the unit: +1 glass, +250 ml, +8 oz', () => {
    expect([quickAddAmount('GLASS'), quickAddMl('GLASS')]).toEqual([1, 250]);
    expect([quickAddAmount('ML'), quickAddMl('ML')]).toEqual([250, 250]);
    expect([quickAddAmount('OZ'), quickAddMl('OZ')]).toEqual([8, 237]);
  });

  it('parses a typed amount in the unit, comma or dot, within one drink', () => {
    expect(parseAmount('330', 'ML')).toBe(330);
    expect(parseAmount('1,5', 'GLASS')).toBe(375);
    expect(parseAmount(' 12 ', 'OZ')).toBe(355);
    expect(parseAmount('0', 'ML')).toBeNull();
    expect(parseAmount('5001', 'ML')).toBeNull();
    expect(parseAmount('21', 'GLASS')).toBeNull(); // 5250 ml
    expect(parseAmount('-1', 'ML')).toBeNull();
    expect(parseAmount('abc', 'ML')).toBeNull();
    expect(parseAmount('', 'GLASS')).toBeNull();
  });

  it('shows a goal on the stepper in the unit, snapped and in range', () => {
    expect(goalInUnit(2000, 'GLASS')).toBe(8);
    expect(goalInUnit(2000, 'ML')).toBe(2000);
    expect(goalInUnit(2000, 'OZ')).toBe(68);
    expect(goalInUnit(6000, 'GLASS')).toBe(20);
    expect(goalInUnit(250, 'ML')).toBe(1000);
    expect(goalInUnit(2100, 'ML')).toBe(2000);
  });

  it('stores a stepper goal in ml within 250–6000', () => {
    expect(goalToMl(10, 'GLASS')).toBe(2500);
    expect(goalToMl(2750, 'ML')).toBe(2750);
    expect(goalToMl(64, 'OZ')).toBe(1893);
    expect(goalToMl(1000, 'GLASS')).toBe(6000);
  });
});

describe('progress', () => {
  it('runs 0–1 toward the goal', () => {
    expect(waterProgress(1000, 2000)).toBe(0.5);
    expect(waterProgress(3000, 2000)).toBe(1);
    expect(waterProgress(0, 0)).toBe(0);
  });
});
