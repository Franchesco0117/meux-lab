import type { Project } from './project.entity.js';

export const PROJECT_REPOSITORY = Symbol('IProjectRepository');

export interface IProjectRepository {
  findByIdForOwner(id: string, ownerId: string): Promise<Project | null>;
  listByOwner(ownerId: string): Promise<Project[]>;
  save(project: Project): Promise<void>;
}
