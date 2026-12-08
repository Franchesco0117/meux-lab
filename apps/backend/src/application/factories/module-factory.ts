import { ModuleDescriptor } from '../../domain/dtos/usability-module.dtos.js';
import { UnknownModuleTypeError } from '../../domain/errors/unknown-module-type.error.js';
import { IUsabilityModule } from '../../domain/interfaces/usability-module.interface.js';

export interface ModuleRegistration {
  descriptor: ModuleDescriptor;
  create: () => IUsabilityModule;
}

export class ModuleFactory {
  private readonly registrationsById = new Map<string, ModuleRegistration>();

  constructor(registrations: readonly ModuleRegistration[]) {
    for (const registration of registrations) {
      const id = registration.descriptor.id;
      if (this.registrationsById.has(id)) {
        throw new Error(`Duplicate usability module registration id: "${id}"`);
      }
      this.registrationsById.set(id, registration);
    }
  }

  has(moduleType: string): boolean {
    return this.registrationsById.has(moduleType);
  }

  create(moduleType: string): IUsabilityModule {
    const registration = this.registrationsById.get(moduleType);
    if (!registration) {
      throw new UnknownModuleTypeError(moduleType);
    }
    return registration.create();
  }

  listAvailable(): ModuleDescriptor[] {
    return Array.from(this.registrationsById.values(), (reg) => reg.descriptor);
  }
}
