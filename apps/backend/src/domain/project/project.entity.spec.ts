import { describe, expect, it } from 'vitest';
import { ProjectName } from './project-name.value-object.js';
import {
  InvalidStateTransitionError,
  Project,
  ProjectState,
} from './project.entity.js';

const CREATED_AT = new Date('2026-12-01T10:00:00.000Z');
const UPDATED_AT = new Date('2026-12-06T12:00:00.000Z');

const makeProject = (
  state: ProjectState = ProjectState.EDITION,
  participantCount = 0,
): Project =>
  new Project(
    'proj-1',
    'user-1',
    ProjectName.create('Card Sorting Study'),
    'card-sorting',
    state,
    participantCount,
    CREATED_AT,
    CREATED_AT,
  );

describe('Project', () => {
  it('initializes with EDITION state, 0 participants, and matching timestamps via create', () => {
    const project = Project.create(
      'proj-1',
      'user-1',
      ProjectName.create('Initial Study'),
      'card-sorting',
      CREATED_AT,
    );

    expect(project.id).toBe('proj-1');
    expect(project.ownerId).toBe('user-1');
    expect(project.name.value).toBe('Initial Study');
    expect(project.moduleType).toBe('card-sorting');
    expect(project.state).toBe(ProjectState.EDITION);
    expect(project.participantCount).toBe(0);
    expect(project.createdAt).toEqual(CREATED_AT);
    expect(project.updatedAt).toEqual(CREATED_AT);
  });

  it.each([
    [ProjectState.EDITION, ProjectState.EDITION, false],
    [ProjectState.EDITION, ProjectState.PUBLIC, true],
    [ProjectState.EDITION, ProjectState.FINALIZED, false],
    [ProjectState.PUBLIC, ProjectState.EDITION, true],
    [ProjectState.PUBLIC, ProjectState.PUBLIC, false],
    [ProjectState.PUBLIC, ProjectState.FINALIZED, true],
    [ProjectState.FINALIZED, ProjectState.EDITION, false],
    [ProjectState.FINALIZED, ProjectState.PUBLIC, false],
    [ProjectState.FINALIZED, ProjectState.FINALIZED, false],
  ] as const)(
    'evaluates transition %s -> %s with 0 participants as %s',
    (from, to, expected) => {
      const project = makeProject(from, 0);

      expect(project.canChangeStateTo(to)).toBe(expected);
    },
  );

  it.each([
    [0, true],
    [1, false],
    [5, false],
  ])(
    'checks PUBLISHED -> EDITION with participantCount=%i -> allowed=%s',
    (participantCount, expected) => {
      const project = makeProject(ProjectState.PUBLIC, participantCount);

      expect(project.canChangeStateTo(ProjectState.EDITION)).toBe(expected);

      if (expected) {
        project.changeState(ProjectState.EDITION, UPDATED_AT);
        expect(project.state).toBe(ProjectState.EDITION);
        expect(project.updatedAt).toEqual(UPDATED_AT);
      } else {
        expect(() =>
          project.changeState(ProjectState.EDITION, UPDATED_AT),
        ).toThrow(InvalidStateTransitionError);
        expect(project.state).toBe(ProjectState.PUBLIC);
        expect(project.updatedAt).toEqual(CREATED_AT);
      }
    },
  );

  it.each([
    [ProjectState.EDITION, ProjectState.PUBLIC],
    [ProjectState.PUBLIC, ProjectState.FINALIZED],
  ] as const)(
    'updates states and updatedAt on valid transition %s -> %s',
    (from, next) => {
      const project = makeProject(from, 0);

      project.changeState(next, UPDATED_AT);

      expect(project.state).toBe(next);
      expect(project.updatedAt).toEqual(UPDATED_AT);
    },
  );

  it.each([
    [ProjectState.EDITION, ProjectState.EDITION],
    [ProjectState.EDITION, ProjectState.FINALIZED],
    [ProjectState.PUBLIC, ProjectState.PUBLIC],
    [ProjectState.FINALIZED, ProjectState.EDITION],
    [ProjectState.FINALIZED, ProjectState.PUBLIC],
    [ProjectState.FINALIZED, ProjectState.FINALIZED],
  ] as const)(
    'throws InvalidStateTransitionError and keeps state and updatedAt intact on %s -> %s',
    (from, invalidNext) => {
      const project = makeProject(from, 0);

      expect(() => project.changeState(invalidNext, UPDATED_AT)).toThrow(
        InvalidStateTransitionError,
      );
      expect(project.state).toBe(from);
      expect(project.updatedAt).toEqual(CREATED_AT);
    },
  );
});
