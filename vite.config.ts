import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { rahContent } from './scripts/content-plugin'

export default defineConfig(({ command, mode }) => {
  const pagesBuild = command === 'build' && mode !== 'offline' && mode !== 'keepsake'
  return {
    plugins: [react(), rahContent(pagesBuild)],
    publicDir: pagesBuild ? false : 'public',
    define: {
      __RAH_SINGLE_FILE__: JSON.stringify(mode === 'keepsake'),
    },
    base: command === 'build' ? '/rah-memory-globe/' : '/',
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: mode === 'keepsake' ? 1500 : 1200,
      ...(mode === 'keepsake' && {
        modulePreload: false,
        rollupOptions: { output: { inlineDynamicImports: true } },
      }),
    },
    test: {
      globals: true,
      include: ['src/**/*.test.{ts,tsx}'],
      testTimeout: 10000,
      environment: 'jsdom',
      setupFiles: './src/test-setup.ts',
    },
  }
})
