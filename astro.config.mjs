import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';

// Vercel sets VERCEL=1 during its build; everywhere else we build a standalone Node server.
export default defineConfig({
  integrations: [react()],
  adapter: process.env.VERCEL ? vercel() : node({ mode: 'standalone' }),
});
