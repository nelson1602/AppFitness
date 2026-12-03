import {
  Controller,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Put,
} from '@nestjs/common';

import type { AuthenticatedUser } from '../auth/domain/auth.types';
import { CurrentUser } from '../auth/presentation/decorators/current-user.decorator';
import { Public } from '../auth/presentation/decorators/public.decorator';
import { AppConfigService, type PublicAppConfig } from './app-config.service';

/**
 * GET /app-config (ADR-P049 amendment 1): read by the app on start and when
 * it returns to the foreground, before or after sign-in. Public and
 * cacheable for a minute: it holds no account data.
 */
@Controller('app-config')
export class AppConfigController {
  constructor(private readonly config: AppConfigService) {}

  @Get('notice-receipt')
  @Header('Cache-Control', 'private, no-store')
  receipt(@CurrentUser() user: AuthenticatedUser) {
    return this.config.receipt(user.id);
  }

  @Put('notices/:id/receipt')
  @HttpCode(204)
  acknowledge(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.config.acknowledge(user.id, id);
  }

  @Public()
  @Get()
  @Header('Cache-Control', 'public, max-age=60')
  read(): Promise<PublicAppConfig> {
    return this.config.publicView();
  }
}
