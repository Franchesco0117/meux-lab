import { ApiProperty } from '@nestjs/swagger';
import type { ModuleDescriptor } from '../../../domain/dtos/usability-module.dtos.js';

export class ModuleDescriptorResponseDto implements ModuleDescriptor {
  @ApiProperty({ example: 'card-sorting' })
  id!: string;

  @ApiProperty({ example: 'Card Sorting' })
  name!: string;

  @ApiProperty({
    example:
      'Organize topics and labels into categories that make sense to participants.',
  })
  description!: string;

  @ApiProperty({ example: 'card-sorting' })
  iconKey!: string;
}
