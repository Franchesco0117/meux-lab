import { describe, expect, it } from 'vitest';
import type { IUsabilityModule } from '../../src/domain/interfaces/usability-module.interface.js';

export function describeUsabilityModuleContract(
  name: string,
  create: () => IUsabilityModule,
): void {
  describe(`${name} honours the IUsabilityModule contract`, () => {
    it('initializes a project without throwing', async () => {
      await expect(
        create().initializeTest('project-1'),
      ).resolves.toBeUndefined();
    });

    it('accepts an empty configuration', async () => {
      await expect(
        create().configureParameters('project-1', {}),
      ).resolves.toBeUndefined();
    });

    it('answers a boolean for any payload and never throws', () => {
      const module = create();
      for (const payload of [null, undefined, 42, 'text', {}, [], { a: 1 }]) {
        expect(typeof module.validateDataStructure(payload)).toBe('boolean');
      }
    });

    it('returns a complete metrics summary', async () => {
      const summary = await create().getMetricsDataSummary('project-1');

      expect(typeof summary.moduleName).toBe('string');
      expect(summary.createdAt).toBeInstanceOf(Date);
      expect(typeof summary.metricsCounter).toBe('number');
      expect(typeof summary.stateSummary).toBe('object');
    });
  });
}
