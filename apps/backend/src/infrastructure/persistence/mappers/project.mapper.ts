import { ProjectName } from '../../../domain/project/project-name.value-object.js';
import {
  Project,
  type ProjectState,
} from '../../../domain/project/project.entity.js';

export type ProjectRowState = 'DRAFT' | 'PUBLISHED' | 'FINALIZED';

export interface ProjectRow {
  id: string;
  ownerId: string;
  name: string;
  moduleType: string;
  state: ProjectRowState;
  participantCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class ProjectMapper {
  static toDomain(row: ProjectRow): Project {
    const name = ProjectName.create(row.name);
    const state: ProjectState = row.state;

    return new Project(
      row.id,
      row.ownerId,
      name,
      row.moduleType,
      state,
      row.participantCount,
      row.createdAt,
      row.updatedAt,
    );
  }

  static toPersistence(project: Project): ProjectRow {
    return {
      id: project.id,
      ownerId: project.ownerId,
      name: project.name.value,
      moduleType: project.moduleType,
      state: project.state,
      participantCount: project.participantCount,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
