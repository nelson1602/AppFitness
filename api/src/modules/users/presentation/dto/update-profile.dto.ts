import {
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  type ActivityLevel,
  type FitnessLevel,
  type Gender,
  WATER_GOAL_MAX_ML,
  WATER_GOAL_MIN_ML,
  WATER_UNITS,
  type WaterUnit,
} from '../../domain/profile.types';

export class UpdateProfileDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'birthDate must be YYYY-MM-DD' })
  birthDate?: string;

  @IsOptional()
  @IsIn(['MALE', 'FEMALE', 'OTHER', 'UNDISCLOSED'])
  gender?: Gender;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Max(300)
  heightCm?: number;

  @IsOptional()
  @IsIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'])
  fitnessLevel?: FitnessLevel;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  yearsTraining?: number;

  @IsOptional()
  @IsIn(['SEDENTARY', 'LIGHT', 'MODERATE', 'ACTIVE', 'VERY_ACTIVE'])
  activityLevel?: ActivityLevel;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  occupation?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(24)
  sleepHoursBaseline?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  stressLevelBaseline?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipment?: string[];

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(7)
  trainingDaysPerWeek?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Max(600)
  sessionDurationMins?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  @Max(20000)
  targetCalories?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2000)
  targetProteinG?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5000)
  targetCarbsG?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2000)
  targetFatG?: number;

  /** v8.1: ISO 3166-1 alpha-2, two uppercase letters ('ZZ' = another country). */
  @IsOptional()
  @Matches(/^[A-Z]{2}$/, {
    message: 'country must be two uppercase letters (ISO 3166-1 alpha-2)',
  })
  country?: string;

  /** ADR-P048 amendment 3: daily water goal in ml; null = the suggested goal. */
  @IsOptional()
  @IsInt()
  @Min(WATER_GOAL_MIN_ML)
  @Max(WATER_GOAL_MAX_ML)
  waterGoalMl?: number | null;

  /** ADR-P048 amendment 3: the unit water is read and typed in. */
  @IsOptional()
  @IsIn(WATER_UNITS)
  waterUnit?: WaterUnit;
}
