export interface ModuleDescriptor {
  id: string;
  name: string;
  description: string;
  iconKey: string;
}

export interface MetricsContractDto {
  moduleName: string;
  createdAt: Date;
  metricsCounter: number;
  stateSummary: Record<string, unknown>;
}
