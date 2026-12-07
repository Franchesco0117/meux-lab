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
  state: ProjectState = ProjectState.DRAFT,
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
  it('initializes with DRAFT state, 0 participants, and matching timestamps via create', () => {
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
    expect(project.state).toBe(ProjectState.DRAFT);
    expect(project.participantCount).toBe(0);
    expect(project.createdAt).toEqual(CREATED_AT);
    expect(project.updatedAt).toEqual(CREATED_AT);
  });

  it.each([
    [ProjectState.DRAFT, ProjectState.DRAFT, false],
    [ProjectState.DRAFT, ProjectState.PUBLISHED, true],
    [ProjectState.DRAFT, ProjectState.FINALIZED, false],
    [ProjectState.PUBLISHED, ProjectState.DRAFT, true],
    [ProjectState.PUBLISHED, ProjectState.PUBLISHED, false],
    [ProjectState.PUBLISHED, ProjectState.FINALIZED, true],
    [ProjectState.FINALIZED, ProjectState.DRAFT, false],
    [ProjectState.FINALIZED, ProjectState.PUBLISHED, false],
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
    'checks PUBLISHED -> DRAFT with participantCount=%i -> allowed=%s',
    (participantCount, expected) => {
      const project = makeProject(ProjectState.PUBLISHED, participantCount);

      expect(project.canChangeStateTo(ProjectState.DRAFT)).toBe(expected);

      if (expected) {
        project.changeState(ProjectState.DRAFT, UPDATED_AT);
        expect(project.state).toBe(ProjectState.DRAFT);
        expect(project.updatedAt).toEqual(UPDATED_AT);
      } else {
        expect(() =>
          project.changeState(ProjectState.DRAFT, UPDATED_AT),
        ).toThrow(InvalidStateTransitionError);
        expect(project.state).toBe(ProjectState.PUBLISHED);
        expect(project.updatedAt).toEqual(CREATED_AT);
      }
    },
  );

  it.each([
    [ProjectState.DRAFT, ProjectState.PUBLISHED],
    [ProjectState.PUBLISHED, ProjectState.FINALIZED],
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
    [ProjectState.DRAFT, ProjectState.DRAFT],
    [ProjectState.DRAFT, ProjectState.FINALIZED],
    [ProjectState.PUBLISHED, ProjectState.PUBLISHED],
    [ProjectState.FINALIZED, ProjectState.DRAFT],
    [ProjectState.FINALIZED, ProjectState.PUBLISHED],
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
