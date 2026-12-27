import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const channel = process.env.BROWSER_CHANNEL || (existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined)
export default defineConfig({
  testDir: 'tests/browser',
  workers: 2,
  use: { baseURL: 'http://127.0.0.1:4260', trace:'retain-on-failure' },
  projects: process.env.CROSS_BROWSER ? ['chromium','firefox','webkit'].map(browserName => ({name:browserName,use:{browserName}})) : [{name:channel || 'chromium',use:{channel}}],
  globalSetup: './tests/preview.js', timeout: 14000
})
