import { expect, type Page } from "@playwright/test";

export class OrderPage {
	constructor(private readonly page: Page) {}
	async expectConfirmation(title: string, total: string) {
		await expect(this.page.getByRole("heading", { name: /^Order #/ })).toBeVisible();
		await expect(this.page.getByTestId("order-status")).toHaveText("placed");
		await expect(this.page.getByTestId("order-item")).toContainText(title);
		await expect(this.page.getByTestId("total")).toHaveText(total);
		await expect(this.page.getByRole("status")).toContainText("Your order has been placed");
	}
}
