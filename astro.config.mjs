import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  base: process.env.BASE_PATH || '/linear_cut',
  devToolbar: { enabled: false },
});
