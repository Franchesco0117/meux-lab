import { describe, expect, it, vi } from 'vitest';
import type { ModuleDescriptor } from '../../domain/dtos/usability-module.dtos.js';
import type { IUsabilityModule } from '../../domain/interfaces/usability-module.interface.js';
import { ModuleFactory, type ModuleRegistration } from './module-factory.js';
import { UnknownModuleTypeError } from '../../domain/errors/unknown-module-type.error.js';

function makeFakeModule(): IUsabilityModule {
  return {
    initializeTest: vi.fn().mockResolvedValue(undefined),
    configureParameters: vi.fn().mockResolvedValue(undefined),
    validateDataStructure: vi.fn().mockReturnValue(false),
    getMetricsDataSummary: vi.fn().mockResolvedValue({
      moduleName: 'Fake',
      createdAt: new Date('2026-12-08T00:00:00.000Z'),
      metricsCounter: 0,
      stateSummary: {},
    }),
  };
}

function makeDescriptor(id: string, name = `Module ${id}`): ModuleDescriptor {
  return {
    id,
    name,
    description: `Description for ${name}`,
    iconKey: `icon-${id}`,
  };
}

describe('ModuleFactory', () => {
  it('creates a registered module via its factory function', () => {
    const expectedModule = makeFakeModule();
    const createFn = vi.fn(() => expectedModule);
    const factory = new ModuleFactory([
      { descriptor: makeDescriptor('card-sorting'), create: createFn },
    ]);

    const instance = factory.create('card-sorting');

    expect(createFn).toHaveBeenCalledTimes(1);
    expect(instance).toBe(expectedModule);
  });

  it('throws UnknownModuleTypeError for an unregistered module type', () => {
    const factory = new ModuleFactory([]);

    expect(() => factory.create('unregistered-type')).toThrow(
      UnknownModuleTypeError,
    );
  });

  it('lists only registered descriptors, including when empty', () => {
    const emptyFactory = new ModuleFactory([]);
    expect(emptyFactory.listAvailable()).toEqual([]);

    const d1 = makeDescriptor('card-sorting', 'Card Sorting');
    const d2 = makeDescriptor('tree-testing', 'Tree Testing');
    const registrations: ModuleRegistration[] = [
      { descriptor: d1, create: makeFakeModule },
      { descriptor: d2, create: makeFakeModule },
    ];
    const factory = new ModuleFactory(registrations);

    expect(factory.listAvailable()).toEqual([d1, d2]);
  });

  it('fails at construction time if two registrations share the same id', () => {
    const reg1: ModuleRegistration = {
      descriptor: makeDescriptor('card-sorting', 'First'),
      create: makeFakeModule,
    };
    const reg2: ModuleRegistration = {
      descriptor: makeDescriptor('card-sorting', 'Second'),
      create: makeFakeModule,
    };

    expect(() => new ModuleFactory([reg1, reg2])).toThrow();
  });

  it('reports accurately with has() for registered and unregistered types', () => {
    const factory = new ModuleFactory([
      { descriptor: makeDescriptor('card-sorting'), create: makeFakeModule },
    ]);

    expect(factory.has('card-sorting')).toBe(true);
    expect(factory.has('other-module')).toBe(false);
  });
});
