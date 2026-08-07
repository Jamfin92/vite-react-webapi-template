import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  // Playwright owns the app lifecycle: both servers start before the first
  // test and stop after the last, unless they are already running (dev flow).
  webServer: [
    {
      command: 'dotnet run --project ../server',
      url: 'http://localhost:5170/api/hello',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm --prefix ../client run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
})
