import { MetricsContractDto } from '../dtos/usability-module.dtos.js';

export interface IUsabilityModule {
  // Prepares the module for a project
  initializeTest(projectId: string): Promise<void>;
  configureParameters(
    projectId: string,
    params: Record<string, unknown>,
  ): Promise<void>;
  //Pure check of a participant payload. Never throws
  validateDataStructure(payload: unknown): boolean;
  getMetricsDataSummary(projectId: string): Promise<MetricsContractDto>;
}
