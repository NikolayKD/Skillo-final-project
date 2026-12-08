import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:3003";

export default defineConfig({
	testDir: "./tests",
	fullyParallel: true,
	timeout: 30_000,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: [["html", { open: "never" }]],
	use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
	projects: [
		{ name: "chrome", testMatch: "**/*.ui.spec.ts", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
		{ name: "firefox", testMatch: "**/*.ui.spec.ts", use: { ...devices["Desktop Firefox"] } },
		{ name: "api", testMatch: "**/*.api.spec.ts" },
	],
	webServer: {
		command: "node ../sorce/app/server.mjs",
		url: `${baseURL}/api/health`,
		reuseExistingServer: !process.env.CI,
		timeout: 15_000,
	},
});


