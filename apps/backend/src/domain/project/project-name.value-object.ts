import { DomainError } from '../errors/domain.error.js';

export class InvalidProjectNameError extends DomainError {
  constructor(reason: string) {
    super(`Invalid project name: ${reason}`);
  }
}

const MAX_LENGTH = 50;
const ALLOWED = /^[\p{L}\p{N} _.,()-]+$/u;

export class ProjectName {
  private constructor(public readonly value: string) {}

  static create(raw: string): ProjectName {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
      throw new InvalidProjectNameError('empty');
    }
    if (trimmed.length > MAX_LENGTH) {
      throw new InvalidProjectNameError('name too long');
    }
    if (!ALLOWED.test(trimmed)) {
      throw new InvalidProjectNameError('invalid characters');
    }

    return new ProjectName(trimmed);
  }
}
