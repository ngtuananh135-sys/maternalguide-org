import { dirname } from 'node:path';
import type { FullConfig } from '@playwright/test';
import { preview } from 'astro';

// Keep the server in the test process so Windows needs no process-tree cleanup.
export default async function startPreview(config: FullConfig) {
  const { hostname, port } = new URL(config.projects[0].use.baseURL!);
  const server = await preview({
    root: dirname(config.rootDir),
    server: { host: hostname, port: Number(port), open: false },
    vite: { preview: { strictPort: true } },
  });
  if (server.port !== Number(port)) {
    await server.stop();
    throw new Error('Astro preview did not bind to the configured Playwright port');
  }
  return async () => { await server.stop(); };
}
