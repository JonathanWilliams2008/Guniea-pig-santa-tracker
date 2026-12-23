/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
//
// GitHub Pages serves a project site (no custom domain) from
// https://<user>.github.io/<repo>/, so the built assets must be referenced
// with that repo-name base path. Override with BASE_PATH if the repo is ever
// renamed or the site moves to a custom domain (where base should be "/").
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? '/guniea-pig-santa-tracker/',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    isolate: false,
  },
})
