import { DomainError } from '../errors/domain.error.js';
import { ProjectName } from './project-name.value-object.js';

export const ProjectState = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  FINALIZED: 'FINALIZED',
} as const;

export type ProjectState = (typeof ProjectState)[keyof typeof ProjectState];

export class InvalidStateTransitionError extends DomainError {
  constructor(from: ProjectState, to: ProjectState) {
    super(`Cannot change state from ${from} to ${to}`);
  }
}

const ALLOWED_TRANSITIONS: Record<ProjectState, readonly ProjectState[]> = {
  DRAFT: [ProjectState.PUBLISHED],
  PUBLISHED: [ProjectState.DRAFT, ProjectState.FINALIZED],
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
      ProjectState.DRAFT,
      0,
      now,
      now,
    );
  }

  canChangeStateTo(next: ProjectState): boolean {
    if (!ALLOWED_TRANSITIONS[this.state].includes(next)) {
      return false;
    }

    if (this.state === ProjectState.PUBLISHED && next === ProjectState.DRAFT) {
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
