import { DomainError } from '../errors/domain.error.js';

export class InvalidTicketTitleError extends DomainError {
  constructor(reason: string) {
    super(`Invalid ticket title: ${reason}`);
  }
}

const MAX_LENGTH = 50;
const ALLOWED = /^[\p{L}\p{N} _.,()-]+$/u;

export class TicketTitle {
  private constructor(public readonly value: string) {}

  static create(raw: string): TicketTitle {
    const trimmed = raw.trim();
    if (trimmed.length === 0) throw new InvalidTicketTitleError('empty');
    if (trimmed.length > MAX_LENGTH)
      throw new InvalidTicketTitleError('too long');
    if (!ALLOWED.test(trimmed))
      throw new InvalidTicketTitleError('invalid characters');
    return new TicketTitle(trimmed);
  }
}
