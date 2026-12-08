import { test as base, expect, type Page } from "@playwright/test";
import { BookNestApi } from "../api/client";
import { CartPage } from "../pages/cart.page";
import { CatalogPage } from "../pages/catalog.page";
import { CheckoutPage } from "../pages/checkout.page";
import { LoginPage } from "../pages/login.page";
import type { Book, User } from "../models";
import { uniqueBook, uniqueEmail } from "../test-data/factory";

type Fixtures = {
	api: BookNestApi;
	customer: { email: string; password: string; name: string; token: string; user: User };
	adminToken: string;
	freshBook: Book;
	loggedInPage: Page;
	catalog: CatalogPage;
	login: LoginPage;
	cart: CartPage;
	checkout: CheckoutPage;
};

export const test = base.extend<Fixtures>({
	api: async ({ request }, use) => use(new BookNestApi(request)),
	customer: async ({ api }, use) => {
		const customer = { name: "QA Customer", email: uniqueEmail(), password: "TestPass123!" };
		const registered = await api.register(customer);
		if (registered.status !== 201) throw new Error("Could not create isolated customer");
		const loggedIn = await api.login({ email: customer.email, password: customer.password });
		if (loggedIn.status !== 200 || !("token" in loggedIn.body)) throw new Error("Could not log in isolated customer");
		await use({ ...customer, token: loggedIn.body.token, user: loggedIn.body.user });
	},
	adminToken: async ({ api }, use) => {
		const login = await api.login({ email: "admin@booknest.test", password: "Admin123!" });
		if (login.status !== 200 || !("token" in login.body)) throw new Error("Could not log in as demo admin");
		await use(login.body.token);
	},
	freshBook: async ({ api, adminToken }, use) => {
		const created = await api.createBook(uniqueBook(), adminToken);
		if (created.status !== 201 || !("id" in created.body)) throw new Error("Could not create isolated book");
		await use(created.body);
		await api.deleteBook(created.body.id, adminToken);
	},
	loggedInPage: async ({ page, customer }, use) => {
		await page.addInitScript(({ token, user }) => {
			localStorage.setItem("booknest.token", token);
			localStorage.setItem("booknest.user", JSON.stringify(user));
		}, { token: customer.token, user: customer.user });
		await use(page);
	},
	catalog: async ({ page }, use) => use(new CatalogPage(page)),
	login: async ({ page }, use) => use(new LoginPage(page)),
	cart: async ({ loggedInPage }, use) => use(new CartPage(loggedInPage)),
	checkout: async ({ loggedInPage }, use) => use(new CheckoutPage(loggedInPage)),
});

export { expect };
