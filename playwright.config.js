import { createServer } from "node:net";
import { defineConfig, devices } from "@playwright/test";

// Set LAB_URL to test a deployed copy instead of the local files.
const deployed = process.env.LAB_URL;

// Uses any free port unless PORT is set, so that tests in several worktrees can run at once.
// Playwright's own processes load this file again and inherit the choice.
process.env.PORT ??= await freePort();
const local = `http://127.0.0.1:${process.env.PORT}/python-lab/`;

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer().on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(String(port)));
    });
  });
}

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0, // Python comes over the network.
  reporter: "list",
  use: { baseURL: deployed ?? local },
  webServer: deployed ? undefined : { command: "node scripts/serve.js", url: local },
  projects: [
    { name: "chrome", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "safari", use: devices["Desktop Safari"] },
  ],
});
