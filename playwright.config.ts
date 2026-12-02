import { defineConfig } from "@playwright/test";

// Uses the Microsoft Edge already installed on the machine. No browser downloads.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3102",
    channel: "msedge",
    trace: "off",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
  ],
  webServer: {
    command: "npm run start",
    url: "http://localhost:3102/login",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
