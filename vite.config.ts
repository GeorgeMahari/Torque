import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { brand } from './src/content.ts'

// BASE_PATH is set by the deploy workflow to "/<repository>/".
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      // Brand colours come from content.ts and reach the CSS as variables.
      name: 'brand-colors',
      transformIndexHtml: (html) => {
        const vars = Object.entries(brand.colors)
          .map(([name, value]) => `--c-${name}:${value}`)
          .join(';')
        return html
          .replace('<!--brand-->', `<style>:root{${vars}}</style>`)
          .replace('%THEME%', brand.colors.ink)
      },
    },
  ],
  build: { target: 'es2022', assetsInlineLimit: 2048 },
  test: { include: ['src/**/*.test.ts'], environment: 'node' },
})
