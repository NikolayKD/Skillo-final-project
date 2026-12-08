import { expect, type Page } from "@playwright/test";

export class CartPage {
	constructor(private readonly page: Page) {}
	async open() { await this.page.goto("/cart"); }
	row(title: string) { return this.page.getByTestId("cart-row").filter({ hasText: title }); }
	async setQuantity(title: string, quantity: number) { await this.row(title).getByRole("spinbutton", { name: `Quantity for ${title}` }).fill(String(quantity)); await this.row(title).getByRole("spinbutton").press("Tab"); }
	async remove(title: string) { await this.row(title).getByRole("button", { name: `Remove ${title}` }).click(); }
	async expectTotal(value: string) { await expect(this.page.getByTestId("total")).toHaveText(value); }
	async expectBadge(value: string) { await expect(this.page.getByTestId("cart-count")).toHaveText(value); }
	async expectEmpty() { await expect(this.page.getByTestId("empty-cart")).toBeVisible(); }
	async expectSubtotal(value: string) { await expect(this.page.getByTestId("subtotal")).toHaveText(value); }
	async expectLineTotal(title: string, value: string) { await expect(this.row(title).getByTestId("line-total")).toHaveText(value); }
	async expectShipping(value: string) { await expect(this.page.getByTestId("shipping")).toHaveText(value); }
}
