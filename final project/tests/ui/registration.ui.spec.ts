import { test, expect } from "../../fixtures/test";
import { uniqueEmail } from "../../test-data/factory";

const invalidCases = [
	{ name: "A", email: "valid@example.test", password: "Password123", error: "Name must be at least 2 characters" },
	{ name: "Valid Name", email: "not-an-email", password: "Password123", error: "Email is not valid" },
	{ name: "Valid Name", email: "valid@example.test", password: "short", error: "Password must be at least 8 characters and contain a number" },
];

for (const scenario of invalidCases) {
	test(`A2 registration explains invalid ${scenario.error.split(" ")[0]!.toLowerCase()} data`, async ({ page }) => {
		await page.goto("/register");
		await page.getByLabel("Full name").fill(scenario.name);
		await page.getByLabel("Email").fill(scenario.email);
		await page.getByLabel("Password").fill(scenario.password);
		await page.getByRole("button", { name: "Register" }).click();
		await expect(page.getByRole("status")).toContainText(scenario.error);
	});
}

test("A1 a visitor creates an account and can log in", async ({ page }) => {
	const email = uniqueEmail();
	await page.goto("/register");
	await page.getByLabel("Full name").fill("New QA Visitor");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill("VisitorPass123!");
	await page.getByRole("button", { name: "Register" }).click();
	await expect(page).toHaveURL(/\/login\?registered=1/);
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill("VisitorPass123!");
	await page.getByRole("button", { name: "Log in" }).click();
	await expect(page.getByTestId("current-user")).toHaveText("Hello, New QA Visitor");
});
