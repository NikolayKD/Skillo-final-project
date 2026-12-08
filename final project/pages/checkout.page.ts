import { type Page } from "@playwright/test";

export class CheckoutPage {
	constructor(private readonly page: Page) {}
	async open() { await this.page.goto("/checkout"); }
	async placeOrder(address: { fullName: string; address: string; city: string; postcode: string }) {
		await this.page.getByLabel("Full name").fill(address.fullName);
        await this.page.getByLabel("Address", { exact: true }).fill(address.address);
        await this.page.getByLabel("City").fill(address.city);
        await this.page.getByLabel("Postcode").fill(address.postcode);
		await this.page.getByRole("button", { name: "Place order" }).click();
	}
}

