import { resolve, sep } from 'node:path';
import { WorkerConfigSchema } from '@cloudflare/config';
import { cleanBuildOutputDir, writeAssets, writeRootConfig, writeWorkerConfig, readBuildOutput } from '@cloudflare/build-output-utils';

// Explicit static routing is required: automatic React detection otherwise
// deploys an SPA fallback that serves the homepage for deep links and typos.
// Versions are pinned together in package.json because this output API evolves.
const root = process.cwd();
const output = resolve(root, '.cloudflare/output');
if (!output.startsWith(resolve(root) + sep)) throw new Error('Invalid build output directory');
await cleanBuildOutputDir(root);
await writeAssets({ root, sourceDirectory: resolve(root, 'dist') });
await writeRootConfig({ root, settings: { accountId: 'dc84316f1345dc061a111443718942df' }, buildContext: { isPreview: false, mode: 'production' } });
await writeWorkerConfig({ root, config: WorkerConfigSchema.parse({
  name: 'pastpaper',
  compatibilityDate: '2026-12-08',
  compatibilityFlags: ['nodejs_compat'],
  domains: ['pastpaper.hasnainmanga.dev'],
  workersDev: false,
  previewUrls: false,
  assets: { htmlHandling: 'drop-trailing-slash', notFoundHandling: '404-page' },
  observability: { enabled: true, headSamplingRate: 1, logs: { enabled: true, invocationLogs: true, persist: true }, traces: { enabled: false } },
}) });
await readBuildOutput(root);
console.log('Validated Cloudflare static output: extensionless HTML routes and real 404 responses.');
