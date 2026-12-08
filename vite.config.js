import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// "base" must match the GitHub repository name so assets load on GitHub Pages.
export default defineConfig({
  base: '/skyside-weather-app/',
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    globals: true
  }
})
