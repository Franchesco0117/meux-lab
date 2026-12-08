import { Module } from '@nestjs/common';
import {
  ModuleFactory,
  type ModuleRegistration,
} from '../../../application/factories/module-factory.js';
import { CardSortingUsabilityModule } from '../../../infrastructure/modules/card-sorting-usability-module.js';
import { UsabilityMethodsController } from './usability-methods.controller.js';
import { AuthModule } from '../../auth.module.js';

export const MODULE_REGISTRATIONS = Symbol('MODULE_REGISTRATIONS');

const registrations: ModuleRegistration[] = [
  {
    descriptor: {
      id: 'card-sorting',
      name: 'Card Sorting',
      description:
        'Organize topics and labels into categories that make sense to participants.',
      iconKey: 'card-sorting',
    },
    create: () => new CardSortingUsabilityModule(),
  },
];

@Module({
  imports: [AuthModule],
  controllers: [UsabilityMethodsController],
  providers: [
    { provide: MODULE_REGISTRATIONS, useValue: registrations },
    {
      provide: ModuleFactory,
      useFactory: (items: ModuleRegistration[]) => new ModuleFactory(items),
      inject: [MODULE_REGISTRATIONS],
    },
  ],
  exports: [ModuleFactory],
})
export class UsabilityMethodsModule {}
