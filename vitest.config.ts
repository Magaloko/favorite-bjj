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
      // worktree has lucide-react 1.8.0 without package.json exports; point
      // straight at the compiled ESM so React.useContext resolves correctly.
      'lucide-react': path.resolve(__dirname, '../../../node_modules/lucide-react'),
    },
  },
})
