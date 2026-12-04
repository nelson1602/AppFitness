import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { AuthenticatedUser } from '../../auth/domain/auth.types';
import { CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { ActiveEntitlementGuard } from '../../subscriptions/presentation/guards/active-entitlement.guard';
import { MealDayChoiceService } from '../application/meal-day-choice.service';
import { mealDayChoiceToWire } from '../infrastructure/meal-day-choice.mapper';
import {
  DeleteMealDayChoiceQueryDto,
  ListMealDayChoicesQueryDto,
  MealDayChoiceParamsDto,
  PutMealDayChoiceDto,
} from './dto/meal-day-choice.dto';

/**
 * The person's own meal day choices — "Omitir" and "Cambia este plato"
 * (FEATURE-032). Authenticated by the global JWT guard; every query is scoped
 * to the signed-in user. Reading stays open in read-only (ADR-P034 Amendment
 * A); writing needs an active entitlement, exactly like `/sync/push`.
 */
@ApiTags('nutrition')
@ApiBearerAuth()
@Controller('users/me/meal-day-choices')
export class MealDayChoicesController {
  constructor(private readonly choices: MealDayChoiceService) {}

  @Get()
  @ApiOperation({
    summary: 'Meal day choices between two calendar dates (inclusive)',
  })
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListMealDayChoicesQueryDto,
  ): Promise<Record<string, unknown>[]> {
    const records = await this.choices.list(user.id, query.from, query.to);
    return records.map(mealDayChoiceToWire);
  }

  @Put(':date/:slot')
  @UseGuards(ActiveEntitlementGuard)
  @ApiOperation({ summary: "Set one meal's choice for one day" })
  async put(
    @CurrentUser() user: AuthenticatedUser,
    @Param() params: MealDayChoiceParamsDto,
    @Body() dto: PutMealDayChoiceDto,
  ): Promise<Record<string, unknown>> {
    return mealDayChoiceToWire(
      await this.choices.put(user.id, params.date, params.slot, {
        skipped: dto.skipped,
        swapDishId: dto.swapDishId,
        version: dto.version,
      }),
    );
  }

  @Delete(':date/:slot')
  @UseGuards(ActiveEntitlementGuard)
  @HttpCode(204)
  @ApiOperation({ summary: "Remove one meal's choice for one day" })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param() params: MealDayChoiceParamsDto,
    @Query() query: DeleteMealDayChoiceQueryDto,
  ): Promise<void> {
    await this.choices.remove(user.id, params.date, params.slot, query.version);
  }
}
