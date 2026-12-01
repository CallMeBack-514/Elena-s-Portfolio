import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  retries: 0,
  reporter: "list",
  webServer: {
    command: "npm run build && npm run preview -- --port 4321",
    port: 4321,
    reuseExistingServer: !process.env.CI,
    // The build now copies full-size video/audio/zine assets, which alone
    // takes over a minute on CI runners before `preview` even starts.
    timeout: 180_000,
  },
  use: {
    baseURL: "http://localhost:4321",
  },
});
