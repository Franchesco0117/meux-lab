import { Inject, Injectable } from '@nestjs/common';
import { IProjectRepository } from '../../domain/project/project.repository.interface.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Project } from '../../domain/project/project.entity.js';
import { ProjectMapper } from '../persistence/mappers/project.mapper.js';

@Injectable()
export class PrismaProjectRepository implements IProjectRepository {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
  ) {}

  async findByIdForOwner(id: string, ownerId: string): Promise<Project | null> {
    const row = await this.prisma.project.findFirst({
      where: {
        id,
        ownerId,
      },
    });

    if (!row) {
      return null;
    }

    return ProjectMapper.toDomain(row);
  }

  async listByOwner(ownerId: string): Promise<Project[]> {
    const rows = await this.prisma.project.findMany({
      where: {
        ownerId,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return rows.map((row) => ProjectMapper.toDomain(row));
  }

  async save(project: Project): Promise<void> {
    const data = ProjectMapper.toPersistence(project);

    await this.prisma.project.upsert({
      where: {
        id: data.id,
      },
      create: {
        id: data.id,
        ownerId: data.ownerId,
        name: data.name,
        moduleType: data.moduleType,
        state: data.state,
        participantCount: data.participantCount,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
      update: {
        name: data.name,
        moduleType: data.moduleType,
        state: data.state,
        participantCount: data.participantCount,
        updatedAt: data.updatedAt,
      },
    });
  }
}
