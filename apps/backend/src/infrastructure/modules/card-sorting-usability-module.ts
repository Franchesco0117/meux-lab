import type { MetricsContractDto } from '../../domain/dtos/usability-module.dtos.js';
import type { IUsabilityModule } from '../../domain/interfaces/usability-module.interface.js';

/**
 * Provisional placeholder implementation for Card Sorting
 * Real domain/persistence logic belongs to Epic 6
 */
export class CardSortingUsabilityModule implements IUsabilityModule {
  async initializeTest(_projectId: string): Promise<void> {
    // Provisional no-op: real initialization will be implemented in Epic 6
  }

  async configureParameters(
    _projectId: string,
    _params: Record<string, unknown>,
  ): Promise<void> {
    // Provisional no-op: real parameter configuration will be implemented in Epic 6
  }

  validateDataStructure(_payload: unknown): boolean {
    // Provisional check: returns false until participant payload validation is implemented in Epic 6
    return false;
  }

  async getMetricsDataSummary(_projectId: string): Promise<MetricsContractDto> {
    // Provisional summary: zeroed metrics until real aggregation is implemented in Epic 6
    return {
      moduleName: 'Card Sorting',
      createdAt: new Date(),
      metricsCounter: 0,
      stateSummary: {},
    };
  }
}
