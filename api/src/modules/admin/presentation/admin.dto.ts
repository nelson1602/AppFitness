import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsISO8601,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { UserStatus } from '@prisma/client';

import { CreateCustomFoodDto } from '../../nutrition/presentation/dto/food.dto';
import {
  PROMOTIONAL_DURATIONS,
  type PromotionalDuration,
} from '../../subscriptions/domain/subscription.types';
import type { FoodKind } from '../application/catalog-admin.service';
import {
  type SortOrder,
  USER_SORT_FIELDS,
  type UserSortField,
} from '../application/user-support.service';
import { STAFF_PASSWORD_MAX } from '../domain/staff.types';

export class RecentActivityQuery {
  @Type(() => Number)
  @IsIn([10, 20, 30, 40, 50, 100, 500, 1000])
  limit = 10;

  @IsOptional()
  @IsIn(['registered', 'verified', 'administrative'])
  type?: 'registered' | 'verified' | 'administrative';
}

const trimText = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

/** No control characters in catalogue text. */
const NO_CONTROL_TEXT = /^[^\p{Cc}]*$/u;

const TOKEN = /^[A-Za-z0-9_-]{20,100}$/;

export class StaffLoginDto {
  @IsEmail()
  @MaxLength(320)
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(STAFF_PASSWORD_MAX * 4)
  password!: string;
}

export class TotpCodeDto {
  @Matches(/^\d{6}$/)
  code!: string;
}

export class InviteTokenDto {
  @Matches(TOKEN)
  token!: string;
}

export class AcceptInviteDto extends InviteTokenDto {
  @IsString()
  @MinLength(1)
  @MaxLength(STAFF_PASSWORD_MAX * 4)
  password!: string;
}

export class ConfirmInviteDto extends InviteTokenDto {
  @Matches(/^\d{6}$/)
  code!: string;
}

export class CreateStaffDto {
  @IsEmail()
  @MaxLength(320)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;

  @IsUUID()
  roleId!: string;
}

export class UpdateStaffDto {
  @IsOptional()
  @IsUUID()
  roleId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string | null;
}

export class CreateRoleDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  @IsArray()
  @ArrayMaxSize(32)
  @IsString({ each: true })
  permissions!: string[];
}

export class UpdateRoleDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(32)
  @IsString({ each: true })
  permissions?: string[];
}

class PageQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 25;
}

export class UserSearchQuery extends PageQuery {
  @IsOptional()
  @IsString()
  @MaxLength(320)
  q?: string;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  /** Whitelisted: anything else is a 400, never SQL. */
  @IsOptional()
  @IsIn(USER_SORT_FIELDS)
  sort?: UserSortField;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: SortOrder;
}

export class AuditQuery extends PageQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  override pageSize = 25;

  @IsOptional()
  @IsString()
  @MaxLength(320)
  staffEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  username?: string;

  @IsOptional()
  @IsUUID()
  staffId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  action?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  targetType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  targetId?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  from?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  to?: Date;
}

export class DeleteUserDto {
  @IsString()
  @MaxLength(320)
  confirmEmail!: string;
}

// ─── Amendment 1 (PR 2) ──────────────────────────────────────────────────────

export class UpdateNoticeDto {
  @IsOptional()
  @IsISO8601({ strict: true })
  @Matches(/Z$/)
  maintenanceExpiresAt?: string | null;

  @IsBoolean()
  maintenanceEnabled!: boolean;

  @IsIn(['info', 'warning'])
  maintenanceTone!: 'info' | 'warning';

  @IsOptional()
  @IsString()
  @MaxLength(300)
  maintenanceMessageEs!: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  maintenanceMessageEn!: string | null;
}

export class UpdateVersionDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2_100_000_000)
  minAndroidVersionCode!: number | null;
}

export class UpdateAppConfigDto extends UpdateNoticeDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2_100_000_000)
  minAndroidVersionCode!: number | null;
}

/**
 * ADR-P034 Amendment A item 13. The field is required: `null` (follow the
 * environment) must be sent on purpose, so an empty body never clears it.
 */
export class UpdatePaywallDto {
  @IsIn(['on', 'off', null])
  enforcement!: 'on' | 'off' | null;
}

export class UserExportQuery {
  @IsOptional()
  @IsString()
  @MaxLength(320)
  q?: string;

  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @IsOptional()
  @IsIn(USER_SORT_FIELDS)
  sort?: UserSortField;

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: SortOrder;
}

export class GrantPromotionalDto {
  @IsIn(PROMOTIONAL_DURATIONS)
  duration!: PromotionalDuration;
}

/** A backoffice catalogue food: a person's custom-food fields plus brand and fiber. */
export class CatalogFoodDto extends CreateCustomFoodDto {
  @IsOptional()
  @Transform(trimText)
  @IsString()
  @Length(1, 80)
  @Matches(NO_CONTROL_TEXT, { message: 'brand contains invalid characters' })
  brand?: string | null;

  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(1000)
  fiberPerServing?: number | null;
}

export class FoodListQuery extends PageQuery {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;

  @IsOptional()
  @IsIn(['bundled', 'external', 'staff'])
  kind?: FoodKind;

  @IsOptional()
  @IsIn(['active', 'retired'])
  status?: 'active' | 'retired';
}

export class ExerciseListQuery extends PageQuery {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  q?: string;
}
