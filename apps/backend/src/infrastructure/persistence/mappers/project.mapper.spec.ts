import { describe, expect, it } from 'vitest';
import { ProjectName } from '../../../domain/project/project-name.value-object.js';
import {
  Project,
  ProjectState,
} from '../../../domain/project/project.entity.js';
import { ProjectMapper, ProjectRow } from './project.mapper.js';

const CREATED_AT = new Date('2026-12-01T08:30:00.000Z');
const UPDATED_AT = new Date('2026-12-06T14:30:00.000Z');

describe('ProjectMapper', () => {
  it('converts a persistence row to a Project domain entity with ProjectName', () => {
    const row: ProjectRow = {
      id: 'proj-100',
      ownerId: 'user-200',
      name: 'Card Sorting Evaluation',
      moduleType: 'card-sorting',
      state: 'PUBLISHED',
      participantCount: 3,
      createdAt: CREATED_AT,
      updatedAt: UPDATED_AT,
    };

    const project = ProjectMapper.toDomain(row);

    expect(project).toBeInstanceOf(Project);
    expect(project.id).toBe('proj-100');
    expect(project.ownerId).toBe('user-200');
    expect(project.name).toBeInstanceOf(ProjectName);
    expect(project.moduleType).toBe('card-sorting');
    expect(project.state).toBe(ProjectState.PUBLISHED);
    expect(project.participantCount).toBe(3);
    expect(project.createdAt).toEqual(CREATED_AT);
    expect(project.updatedAt).toEqual(UPDATED_AT);
  });

  it('converts a Project domain entity to a persistence row', () => {
    const project = new Project(
      'proj-100',
      'user-200',
      ProjectName.create('Card Sorting Study'),
      'card-sorting',
      ProjectState.FINALIZED,
      7,
      CREATED_AT,
      UPDATED_AT,
    );

    const row = ProjectMapper.toPersistence(project);

    expect(row).toEqual({
      id: 'proj-100',
      ownerId: 'user-200',
      name: 'Card Sorting Study',
      moduleType: 'card-sorting',
      state: 'FINALIZED',
      participantCount: 7,
      createdAt: CREATED_AT,
      updatedAt: UPDATED_AT,
    });
  });

  it.each(['DRAFT', 'PUBLISHED', 'FINALIZED'] as const)(
    'round-trips state %s without data loss',
    (state) => {
      const row: ProjectRow = {
        id: 'proj-roundtrip',
        ownerId: 'user-roundtrip',
        name: 'Back and forth project',
        moduleType: 'card-sorting',
        state,
        participantCount: state === 'DRAFT' ? 0 : 4,
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT,
      };

      const domainEntity = ProjectMapper.toDomain(row);
      const persistedRow = ProjectMapper.toPersistence(domainEntity);

      expect(persistedRow).toEqual(row);
    },
  );
});
