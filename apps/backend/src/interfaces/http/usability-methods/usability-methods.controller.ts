import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ModuleFactory } from '../../../application/factories/module-factory.js';
import { ModuleDescriptorResponseDto } from './module-descriptor.response.dto.js';
import { CookieAuthGuard } from '../../../guards/cookie-auth.guard.js';

@ApiTags('usability-methods')
@ApiCookieAuth()
@UseGuards(CookieAuthGuard)
@Controller('usability-methods')
export class UsabilityMethodsController {
  constructor(private readonly moduleFactory: ModuleFactory) {}

  @Get()
  @ApiOperation({ summary: 'List available usability evaluation methods' })
  @ApiOkResponse({ type: [ModuleDescriptorResponseDto] })
  listAvailable(): ModuleDescriptorResponseDto[] {
    return this.moduleFactory.listAvailable();
  }
}
