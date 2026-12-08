import { resetDatabase } from './test/integration/database.js';
import { User } from './src/domain/entities/user.entity.js';
import { UserAlreadyExistsError } from './src/domain/errors/user-already-exists.error.js';
import { PrismaUserRepository } from './src/domain/interfaces/repositories/prisma-user.repository.js';
import { Email } from './src/domain/value-objects/email.value-object.js';
import { PrismaService } from './src/infrastructure/prisma/prisma.service.js';

function makeUser(
  overrides: Partial<{
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    avatarUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
    termsAcceptedAt: Date;
    failedLoginAttempts: number;
    lockedUntil: Date | null;
  }> = {},
): User {
  const now = new Date('2026-12-08T12:00:00.000Z');

  return new User(
    overrides.id ?? 'user-1',
    overrides.name ?? 'User Name',
    Email.create(overrides.email ?? 'user.name@example.com'),
    overrides.passwordHash ?? '$2b$10$hashedpasswordexample',
    overrides.avatarUrl ?? null,
    overrides.createdAt ?? now,
    overrides.updatedAt ?? now,
    overrides.termsAcceptedAt ?? now,
    overrides.failedLoginAttempts ?? 0,
    overrides.lockedUntil ?? null,
  );
}

describe('PrismaUserRepository (integration)', () => {
  const prisma = new PrismaService();
  const repository = new PrismaUserRepository(prisma);

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('saves and retrieves a user by id with all fields intact, including Email', async () => {
    const createdAt = new Date('2026-12-01T10:00:00.000Z');
    const updatedAt = new Date('2026-12-02T15:30:00.000Z');
    const termsAcceptedAt = new Date('2026-12-01T10:00:00.000Z');
    const lockedUntil = new Date('2026-12-02T16:00:00.000Z');

    const user = makeUser({
      id: 'user-1',
      name: 'User Name',
      email: 'user.name@example.com',
      passwordHash: '$2b$10$hashedpasswordexample',
      avatarUrl: 'https://example.com/avatar.png',
      createdAt,
      updatedAt,
      termsAcceptedAt,
      failedLoginAttempts: 2,
      lockedUntil,
    });

    await repository.save(user);

    const found = await repository.findById('user-1');

    expect(found).not.toBeNull();
    expect(found?.id).toBe('user-1');
    expect(found?.email).toBeInstanceOf(Email);
    expect(found?.email.value).toBe('user.name@example.com');
    expect(found?.passwordHash).toBe('$2b$10$hashedpasswordexample');
    expect(found?.avatarUrl).toBe('https://example.com/avatar.png');
    expect(found?.createdAt).toEqual(createdAt);
    expect(found?.updatedAt).toEqual(updatedAt);
    expect(found?.termsAcceptedAt).toEqual(termsAcceptedAt);
    expect(found?.failedLoginAttempts).toBe(2);
    expect(found?.lockedUntil).toEqual(lockedUntil);
  });

  it('returns null when searching for a non-existent user id', async () => {
    const found = await repository.findById('non-existent-id');

    expect(found).toBeNull();
  });

  it('finds a user by email regardless of letter casing', async () => {
    const user = makeUser({
      id: 'user-2',
      name: 'User2 Name',
      email: 'user2.name@example.com',
    });

    await repository.save(user);

    const queryEmail = Email.create('USER2.NAME@EXAMPLE.COM');
    const found = await repository.findByEmail(queryEmail);

    expect(found).not.toBeNull();
    expect(found?.id).toBe('user-2');
    expect(found?.email.value).toBe('user2.name@example.com');
  });

  it('', async () => {
    const firstUser = makeUser({
      id: 'user-3',
      email: 'user.duplicate@example.com',
    });
    const secondUser = makeUser({
      id: 'user-4',
      email: 'user.DUPLICATE@example.com',
    });

    await repository.save(firstUser);

    await expect(repository.save(secondUser)).rejects.toThrow(
      UserAlreadyExistsError,
    );
  });
});
