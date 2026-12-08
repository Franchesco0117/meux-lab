import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

// Local runs read the test URL from .env.test. In CI the file does not exist and
// DATABASE_URL comes from the job, so a missing file is fine
config({ path: '.env.test', override: true, quiet: true });

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.integration-spec.ts'],
    globalSetup: ['./test/integration/global-setup.ts'],
    // All files share one database, so they must run one after another
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
