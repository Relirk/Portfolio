import { defineConfig, devices } from "@playwright/test";

const port = 4173;

// Runs against the built site, so run "npm run build" first.
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  // Every page draws WebGL without a graphics card; more at once is slower.
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  // Browsers under test paint without a graphics card, so a click can take a while.
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "on-first-retry",
  },
  webServer: {
    command: `npx -y superstatic@10 . --port ${port} --host 127.0.0.1 --config firebase.json`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chrome", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "safari", use: devices["Desktop Safari"] },
    { name: "android", use: devices["Pixel 7"] },
    { name: "iphone", use: devices["iPhone 15"] },
  ],
});
