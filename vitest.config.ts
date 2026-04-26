import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    exclude: ['node_modules', '.claude', 'dist'],
    // worktree: rolldown .node binary is locked by another process in forks pool;
    // vmForks avoids the dlopen issue while still giving proper isolation.
    pool: 'vmForks',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
