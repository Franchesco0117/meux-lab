import { DomainError } from './domain.error.js';

export class UnknownModuleTypeError extends DomainError {
  constructor(moduleType: string) {
    super(`Unknown usability module type: "${moduleType}"`);
    this.name = 'UnknownModuleTypeError';
  }
}
