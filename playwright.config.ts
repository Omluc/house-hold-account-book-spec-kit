import { defineConfig, devices } from "@playwright/test";

const HOST = process.env.E2E_HOST ?? "127.0.0.1";
const PORT = Number(process.env.E2E_PORT ?? 3100);
const baseURL = process.env.BASE_URL ?? `http://${HOST}:${PORT}`;
const useExternalServer = process.env.E2E_USE_EXTERNAL_SERVER === "1";

const webServer = useExternalServer
  ? undefined
  : {
      command: `pnpm run build && pnpm run start -- --hostname ${HOST} --port ${PORT}`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    };

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
    headless: true,
  },
  webServer,
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
