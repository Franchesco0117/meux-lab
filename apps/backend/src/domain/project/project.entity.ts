import { DomainError } from '../errors/domain.error.js';
import { ProjectName } from './project-name.value-object.js';

export const ProjectState = {
  EDITION: 'EDITION',
  PUBLIC: 'PUBLIC',
  FINALIZED: 'FINALIZED',
} as const;

export type ProjectState = (typeof ProjectState)[keyof typeof ProjectState];

export class InvalidStateTransitionError extends DomainError {
  constructor(from: ProjectState, to: ProjectState) {
    super(`Cannot change state from ${from} to ${to}`);
  }
}

const ALLOWED_TRANSITIONS: Record<ProjectState, readonly ProjectState[]> = {
  EDITION: [ProjectState.PUBLIC],
  PUBLIC: [ProjectState.EDITION, ProjectState.FINALIZED],
  FINALIZED: [],
};

export class Project {
  constructor(
    public readonly id: string,
    public readonly ownerId: string,
    public name: ProjectName,
    public readonly moduleType: string,
    public state: ProjectState,
    public readonly participantCount: number,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  static create(
    id: string,
    ownerId: string,
    name: ProjectName,
    moduleType: string,
    now: Date,
  ): Project {
    return new Project(
      id,
      ownerId,
      name,
      moduleType,
      ProjectState.EDITION,
      0,
      now,
      now,
    );
  }

  canChangeStateTo(next: ProjectState): boolean {
    if (!ALLOWED_TRANSITIONS[this.state].includes(next)) {
      return false;
    }

    if (this.state === ProjectState.PUBLIC && next === ProjectState.EDITION) {
      return this.participantCount === 0;
    }

    return true;
  }

  changeState(next: ProjectState, now: Date): void {
    if (!this.canChangeStateTo(next)) {
      throw new InvalidStateTransitionError(this.state, next);
    }
    this.state = next;
    this.updatedAt = now;
  }
}
