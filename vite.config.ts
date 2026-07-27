import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { cloudflare } from '@cloudflare/vite-plugin'

const isGitHubPagesBuild = process.env.VITE_GITHUB_PAGES === 'true'

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [vue(), ...(isGitHubPagesBuild ? [] : [cloudflare()])],
})
