import { type Page } from "@playwright/test";

export class LoginPage {
	constructor(private readonly page: Page) {}
	async open(returnTo?: string) { await this.page.goto(returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login"); }
	async login(email: string, password: string) {
		await this.page.getByLabel("Email").fill(email);
		await this.page.getByLabel("Password").fill(password);
		await this.page.getByRole("button", { name: "Log in" }).click();
	}
}
