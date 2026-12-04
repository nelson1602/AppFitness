import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  Matches,
  Min,
  ValidateIf,
} from 'class-validator';

import {
  DISH_ID_PATTERN,
  MEAL_DAY_CHOICE_SLOTS,
  type MealDayChoiceSlot,
} from '../../domain/meal-day-choice.types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class ListMealDayChoicesQueryDto {
  @Matches(DATE, { message: 'from must be YYYY-MM-DD' })
  from!: string;

  @Matches(DATE, { message: 'to must be YYYY-MM-DD' })
  to!: string;
}

export class MealDayChoiceParamsDto {
  @Matches(DATE, { message: 'date must be YYYY-MM-DD' })
  date!: string;

  @IsIn(MEAL_DAY_CHOICE_SLOTS)
  slot!: MealDayChoiceSlot;
}

export class PutMealDayChoiceDto {
  /** "Omitir": true closes the meal today; false reopens it. */
  @IsBoolean()
  skipped!: boolean;

  /** "Cambia este plato": a catalogue dish id, or null for the plan's dish. */
  @ValidateIf((_, value) => value !== null)
  @Matches(DISH_ID_PATTERN, {
    message: 'swapDishId must be null or a dish id (a-z, 0-9, _; up to 64)',
  })
  swapDishId!: string | null;

  /** The version last read; omit only for a meal with no choice yet. */
  @IsOptional()
  @IsInt()
  @Min(1)
  version?: number;
}

export class DeleteMealDayChoiceQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version!: number;
}
