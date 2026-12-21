import codeCoverageTask from '@cypress/code-coverage/task';
import { defineConfig } from 'cypress';

export default defineConfig({
  expose: {
    coverage: false,
    codeCoverage: { expectFrontendCoverageOnly: true },
  },
  e2e: {
    baseUrl: 'http://127.0.0.1:4200',
    setupNodeEvents(on, config) {
      if (config.expose.coverage === true) {
        codeCoverageTask(on, config);
      }
      return config;
    },
  },
});
