import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import type { AuthenticatedUser } from '../../auth/domain/auth.types';
import { CurrentUser } from '../../auth/presentation/decorators/current-user.decorator';
import { ActiveEntitlementGuard } from '../../subscriptions/presentation/guards/active-entitlement.guard';
import { WaterLogService } from '../application/water-log.service';
import { waterLogToWire } from '../infrastructure/water-log.mapper';
import {
  CreateWaterLogDto,
  DeleteWaterLogQueryDto,
  ListWaterLogsQueryDto,
  UpdateWaterLogDto,
} from './dto/water-log.dto';

/**
 * The person's own water logs (ADR-P048 amendment 3). Authenticated by the
 * global JWT guard; every query is scoped to the signed-in user. Reading
 * stays open in read-only (ADR-P034 Amendment A); writing needs an active
 * entitlement, exactly like `/sync/push`.
 */
@ApiTags('water')
@ApiBearerAuth()
@Controller('users/me/water-logs')
export class WaterLogsController {
  constructor(private readonly water: WaterLogService) {}

  @Get()
  @ApiOperation({
    summary: 'Water logs between two calendar dates (inclusive)',
  })
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListWaterLogsQueryDto,
  ): Promise<Record<string, unknown>[]> {
    const records = await this.water.list(user.id, query.from, query.to);
    return records.map(waterLogToWire);
  }

  @Post()
  @UseGuards(ActiveEntitlementGuard)
  @ApiOperation({ summary: 'Log a drink (ml)' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWaterLogDto,
  ): Promise<Record<string, unknown>> {
    return waterLogToWire(await this.water.create(user.id, dto));
  }

  @Patch(':id')
  @UseGuards(ActiveEntitlementGuard)
  @ApiOperation({ summary: "Change a drink's amount (ml)" })
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWaterLogDto,
  ): Promise<Record<string, unknown>> {
    return waterLogToWire(
      await this.water.update(user.id, id, dto.ml, dto.version),
    );
  }

  @Delete(':id')
  @UseGuards(ActiveEntitlementGuard)
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a drink' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: DeleteWaterLogQueryDto,
  ): Promise<void> {
    await this.water.remove(user.id, id, query.version);
  }
}
