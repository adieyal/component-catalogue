/**
 * Test command - Run Playwright visual tests.
 */

import { loadConfig } from '../config/index.js';
import { loadRegistryFiles } from '../registry/file-loader.js';
import { loadRegistry, validateRegistry, getAllHarnessUrls } from '@clearforest/catalogue-core';
import { startPreviewServer, buildStatic } from '../vite/server.js';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import pc from 'picocolors';

export interface TestOptions {
  config?: string;
  update?: boolean;
  headed?: boolean;
}

export async function test(options: TestOptions = {}): Promise<void> {
  console.log(pc.cyan('Running visual tests...'));

  try {
    const config = await loadConfig({
      configFile: options.config,
    });

    // First validate the registry
    console.log(pc.dim('Validating registry...'));
    const rawData = loadRegistryFiles({ registryPath: config.registryPath });
    const { registry, errors: parseErrors } = loadRegistry(rawData);

    if (parseErrors.length > 0) {
      console.log(pc.red('Registry validation failed:'));
      for (const error of parseErrors) {
        console.log(pc.red(`  ${error.file}: ${error.path}: ${error.message}`));
      }
      process.exit(1);
    }

    const crossRefResult = validateRegistry(registry);
    if (!crossRefResult.valid) {
      console.log(pc.red('Cross-reference validation failed'));
      process.exit(1);
    }

    // Build the static site
    console.log(pc.dim('Building catalogue...'));
    await buildStatic(config);

    // Generate harness URLs for testing
    const breakpoints = config.playwright?.breakpoints || [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'desktop', width: 1024, height: 768 },
    ];

    const harnessUrls = getAllHarnessUrls(
      registry,
      breakpoints.map(bp => ({ width: bp.width, height: bp.height }))
    );

    // Generate Playwright test file
    const testDir = join(config.configDir, '.catalogue-tests');
    if (!existsSync(testDir)) {
      mkdirSync(testDir, { recursive: true });
    }

    const testFile = generatePlaywrightTest(harnessUrls, config);
    const testFilePath = join(testDir, 'visual.spec.ts');
    writeFileSync(testFilePath, testFile);

    // Generate Playwright config
    const playwrightConfig = generatePlaywrightConfig(config, testDir);
    const configFilePath = join(testDir, 'playwright.config.ts');
    writeFileSync(configFilePath, playwrightConfig);

    // Run Playwright
    console.log(pc.dim('Running Playwright tests...'));

    const args = ['playwright', 'test', '-c', configFilePath];
    if (options.update) {
      args.push('--update-snapshots');
    }
    if (options.headed) {
      args.push('--headed');
    }

    const playwrightProcess = spawn('npx', args, {
      cwd: config.configDir,
      stdio: 'inherit',
      shell: true,
    });

    playwrightProcess.on('close', (code) => {
      if (code === 0) {
        console.log(pc.green('\n✓ All visual tests passed'));
      } else {
        console.log(pc.red(`\n✗ Tests failed with code ${code}`));
        process.exit(code || 1);
      }
    });
  } catch (error) {
    console.error(pc.red('Error running tests:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

function generatePlaywrightTest(
  harnessUrls: Array<{
    scenarioId: string;
    componentId: string;
    url: string;
    theme: string;
    width?: number;
    height?: number;
  }>,
  config: { port: number }
): string {
  const baseUrl = `http://localhost:${config.port}`;

  return `
import { test, expect } from '@playwright/test';

const scenarios = ${JSON.stringify(harnessUrls, null, 2)};

for (const scenario of scenarios) {
  const testName = [
    scenario.componentId,
    scenario.scenarioId,
    scenario.theme,
    scenario.width ? \`\${scenario.width}x\${scenario.height}\` : 'default',
  ].join('-');

  test(testName, async ({ page }) => {
    const url = '${baseUrl}#' + scenario.url;
    await page.goto(url);

    // Wait for component to render
    await page.waitForSelector('[data-catalogue-container]');

    // Take screenshot
    const container = page.locator('[data-catalogue-container]');
    await expect(container).toHaveScreenshot(\`\${testName}.png\`);
  });
}
`;
}

function generatePlaywrightConfig(
  config: { port: number; configDir: string; playwright?: { screenshotDir?: string } },
  testDir: string
): string {
  const screenshotDir = config.playwright?.screenshotDir
    ? resolve(config.configDir, config.playwright.screenshotDir)
    : join(config.configDir, 'screenshots');

  return `
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '${testDir}',
  snapshotDir: '${screenshotDir}',
  snapshotPathTemplate: '{snapshotDir}/{testName}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:${config.port}',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npx vite preview --port ${config.port}',
    port: ${config.port},
    reuseExistingServer: !process.env.CI,
    cwd: '${config.configDir}',
  },
});
`;
}
