import { defineConfig } from 'astro/config';
import { writeFile } from 'node:fs/promises';
import { indexingFiles, siteConfig } from './src/site.ts';

const site = siteConfig(process.env);
export default defineConfig({
  output: 'static',
  base: site.base,
  site: site.origin,
  devToolbar: { enabled: false },
  integrations: [
    {
      name: 'indexing-files',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          for (const [file, contents] of Object.entries(indexingFiles(site)))
            await writeFile(new URL(file, dir), contents);
        },
      },
    },
  ],
});
