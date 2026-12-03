import { Module, OnModuleInit } from '@nestjs/common';

import { SubscriptionModule } from '../subscriptions/subscription.module';
import { SyncEntityRegistry } from '../sync/domain/sync-entity-registry';
import { SyncModule } from '../sync/sync.module';
import { WaterLogService } from './application/water-log.service';
import { WaterLogRepositoryPort } from './domain/water-log.repository';
import { PrismaWaterLogRepository } from './infrastructure/prisma-water-log.repository';
import { WaterLogSyncHandler } from './infrastructure/water-log-sync.handler';
import { WaterLogsController } from './presentation/water-logs.controller';

/**
 * Water (ADR-P048 amendment 3): `water_logs` synced like the other wellness
 * entities, plus REST endpoints over the same repository. The goal and the
 * unit live on the profile (`user_profiles.water_goal_ml` / `water_unit`).
 * Wellness data: no field encryption and no audit logging.
 */
@Module({
  imports: [SyncModule, SubscriptionModule],
  controllers: [WaterLogsController],
  providers: [
    { provide: WaterLogRepositoryPort, useClass: PrismaWaterLogRepository },
    WaterLogSyncHandler,
    WaterLogService,
  ],
})
export class WaterModule implements OnModuleInit {
  constructor(
    private readonly registry: SyncEntityRegistry,
    private readonly handler: WaterLogSyncHandler,
  ) {}

  onModuleInit(): void {
    this.registry.register(this.handler);
  }
}
