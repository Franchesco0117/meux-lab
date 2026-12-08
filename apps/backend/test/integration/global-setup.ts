import { execSync } from 'child_process';

export default function setup(): void {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL is not set. Integration tests need a test database',
    );
  }

  const databaseName = new URL(url).pathname.replace('/', '');
  if (!databaseName.endsWith('_test')) {
    throw new Error(
      `Refusing to run: "${databaseName}" does not end with "_test" ` +
        'Integration test empty tables, so they only run against a test database',
    );
  }

  console.log(`[integration] using database "${databaseName}"`);

  //Bring the test database up to date with every migration
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
