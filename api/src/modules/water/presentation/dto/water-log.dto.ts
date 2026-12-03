import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';

import {
  WATER_LOG_MAX_ML,
  WATER_LOG_MIN_ML,
  WATER_LOG_SOURCES,
  type WaterLogSource,
} from '../../domain/water-log.types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class ListWaterLogsQueryDto {
  @Matches(DATE, { message: 'from must be YYYY-MM-DD' })
  from!: string;

  @Matches(DATE, { message: 'to must be YYYY-MM-DD' })
  to!: string;
}

export class CreateWaterLogDto {
  /** Client-generated id (offline-safe retries); the server mints one if absent. */
  @IsOptional()
  @IsUUID()
  id?: string;

  @Matches(DATE, { message: 'date must be YYYY-MM-DD' })
  date!: string;

  @IsInt()
  @Min(WATER_LOG_MIN_ML)
  @Max(WATER_LOG_MAX_ML)
  ml!: number;

  @IsIn(WATER_LOG_SOURCES)
  source!: WaterLogSource;

  @IsISO8601()
  loggedAt!: string;
}

export class UpdateWaterLogDto {
  @IsInt()
  @Min(WATER_LOG_MIN_ML)
  @Max(WATER_LOG_MAX_ML)
  ml!: number;

  /** The version the client last saw; a stale one is a 409. */
  @IsInt()
  @Min(1)
  version!: number;
}

export class DeleteWaterLogQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version!: number;
}
