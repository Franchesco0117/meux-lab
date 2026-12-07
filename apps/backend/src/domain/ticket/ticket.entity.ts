import { TicketTitle } from './ticket-title.value-object.js';
import { DomainError } from '../errors/domain.error.js';

export const TicketState = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  CLOSED: 'CLOSED',
} as const;
export type TicketState = (typeof TicketState)[keyof typeof TicketState];

export class InvalidStateTransitionError extends DomainError {
  constructor(from: TicketState, to: TicketState) {
    super(`Canot change state from ${from} to ${to}`);
  }
}

// one place that says wich moves are allowed
const ALLOWED_TRANSITIONS: Record<TicketState, readonly TicketState[]> = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['OPEN', 'CLOSED'],
  CLOSED: [],
};

export class Ticket {
  constructor(
    public readonly id: string,
    public readonly ownerId: string,
    public title: TicketTitle,
    public state: TicketState,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  static create(
    id: string,
    ownerId: string,
    title: TicketTitle,
    now: Date,
  ): Ticket {
    return new Ticket(id, ownerId, title, TicketState.OPEN, now, now);
  }

  canChangeStateTo(next: TicketState): boolean {
    return ALLOWED_TRANSITIONS[this.state].includes(next);
  }

  changeState(next: TicketState, now: Date): void {
    if (!this.canChangeStateTo(next))
      throw new InvalidStateTransitionError(this.state, next);
    this.state = next;
    this.updatedAt = now;
  }
}
