import { Module, OnModuleInit } from '@nestjs/common';

import { SubscriptionModule } from '../subscriptions/subscription.module';
import { SyncEntityRegistry } from '../sync/domain/sync-entity-registry';
import { SyncModule } from '../sync/sync.module';
import { MealDayChoiceService } from './application/meal-day-choice.service';
import { MealDayChoiceRepositoryPort } from './domain/meal-day-choice.repository';
import { MealDayChoiceSyncHandler } from './infrastructure/meal-day-choice-sync.handler';
import { PrismaMealDayChoiceRepository } from './infrastructure/prisma-meal-day-choice.repository';
import { MealDayChoicesController } from './presentation/meal-day-choices.controller';

/**
 * Meal day choices (FEATURE-032): "Omitir" and "Cambia este plato" synced like
 * the other wellness entities, plus REST endpoints over the same repository.
 * Wellness data: no field encryption and no audit logging.
 */
@Module({
  imports: [SyncModule, SubscriptionModule],
  controllers: [MealDayChoicesController],
  providers: [
    {
      provide: MealDayChoiceRepositoryPort,
      useClass: PrismaMealDayChoiceRepository,
    },
    MealDayChoiceSyncHandler,
    MealDayChoiceService,
  ],
})
export class MealDayChoicesModule implements OnModuleInit {
  constructor(
    private readonly registry: SyncEntityRegistry,
    private readonly handler: MealDayChoiceSyncHandler,
  ) {}

  onModuleInit(): void {
    this.registry.register(this.handler);
  }
}
