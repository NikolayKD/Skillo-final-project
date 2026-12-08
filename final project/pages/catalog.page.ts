import { expect, type Locator, type Page } from "@playwright/test";

export class CatalogPage {
	readonly search: Locator;
	readonly genre: Locator;
	readonly sort: Locator;
	readonly cards: Locator;
	readonly message: Locator;

	constructor(private readonly page: Page) {
		this.search = page.getByRole("searchbox", { name: "Search" });
		this.genre = page.getByLabel("Genre");
		this.sort = page.getByLabel("Sort by");
		this.cards = page.getByTestId("book-card");
		this.message = page.getByRole("status");
	}

	async open(query = "") { await this.page.goto(`/${query}`); }
	async searchFor(value: string) { await this.search.fill(value); await this.page.getByRole("button", { name: "Search" }).click(); }
	async titles(): Promise<string[]> { return this.cards.locator("h2").allTextContents(); }
	card(title: string) { return this.cards.filter({ has: this.page.getByRole("heading", { name: title, exact: true }) }); }
	async addToCart(title: string) { await this.card(title).getByRole("button", { name: `Add ${title} to cart` }).click(); }
	async waitForLoaded() { await expect(this.page.getByTestId("results-count")).not.toBeEmpty(); }
	async expectOnlyBook(title: string) { await expect(this.cards).toHaveCount(1); await expect(this.card(title)).toBeVisible(); }
	async expectNoResults() { await expect(this.page.getByText("No books match your search.")).toBeVisible(); }
	async expectOutOfStock(title: string) { await expect(this.card(title).getByText("Out of stock")).toBeVisible(); await expect(this.card(title).getByRole("button", { name: "Add to cart" })).toBeDisabled(); }
	async expectGenres(genre: string) { await expect(this.cards).not.toHaveCount(0); await expect(this.cards.filter({ hasNotText: genre })).toHaveCount(0); }
}
