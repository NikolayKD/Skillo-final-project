import { OrderPage } from "../../pages/order.page";
import { test, expect } from "../../fixtures/test";

test("B1 search by partial title narrows the catalog to the matching book", async ({ catalog }) => {
	await catalog.open();
	await catalog.waitForLoaded();
	await catalog.searchFor("Silent Harbor");
	await catalog.expectOnlyBook("The Silent Harbor");
});

test("B4 an unmatched search explains that no books were found", async ({ catalog }) => {
	await catalog.open();
	await catalog.searchFor("no-such-title-qa");
	await catalog.expectNoResults();
});

test("B5 URL genre and sort parameters apply to the catalog", async ({ catalog, page }) => {
	await catalog.open("?genre=Fantasy&sort=price-asc");
	await catalog.waitForLoaded();
	await expect(page).toHaveURL(/genre=Fantasy.*sort=price-asc/);
	await catalog.expectGenres("Fantasy");
});

test("B6 an out-of-stock title is labeled and cannot be added", async ({ catalog }) => {
	await catalog.open("?search=Midnight+Library+Cats");
	await catalog.waitForLoaded();
	await catalog.expectOutOfStock("Midnight Library Cats");
});

test("C1 adding an isolated book updates the cart badge and cart contents", async ({ api, customer, freshBook, loggedInPage, catalog, cart }) => {
	await api.addCartItem(freshBook.id, 2, customer.token);
	await catalog.open();
	await expect(loggedInPage.getByTestId("cart-count")).toHaveText("2");
	await cart.open();
	await expect(cart.row(freshBook.title)).toBeVisible();
	await cart.expectSubtotal("€24.68");
});

test("C3 removing the only cart item leaves a clear empty-cart state", async ({ api, customer, freshBook, cart }) => {
	await api.addCartItem(freshBook.id, 1, customer.token);
	await cart.open();
	await cart.remove(freshBook.title);
	await cart.expectEmpty();
});

test("D2 shipping costs €4.99 below €50 and becomes free at €50", async ({ api, customer, adminToken, cart }) => {
	const lower = await api.createBook({ title: "Boundary Low QA", author: "QA", genre: "Fiction", price: 49.99, stock: 5 }, adminToken);
	expect(lower.status).toBe(201);
	if (!("id" in lower.body)) throw new Error("Book creation failed");
	try {
		await api.addCartItem(lower.body.id, 1, customer.token);
		await cart.open();
		await cart.expectShipping("€4.99");
	} finally { await api.deleteBook(lower.body.id, adminToken); }
	const exact = await api.createBook({ title: "Boundary Exact QA", author: "QA", genre: "Fiction", price: 50, stock: 5 }, adminToken);
	expect(exact.status).toBe(201);
	if (!("id" in exact.body)) throw new Error("Book creation failed");
	try {
		await api.addCartItem(exact.body.id, 1, customer.token);
		await cart.open();
		await cart.expectShipping("FREE");
	} finally { await api.deleteBook(exact.body.id, adminToken); }
});

test("D1 checkout places an order with the expected book and total", async ({ api, customer, freshBook, loggedInPage, cart, checkout }) => {
	await api.addCartItem(freshBook.id, 1, customer.token);
	await checkout.open();
	await checkout.placeOrder({ fullName: "QA Customer", address: "1 Test Street", city: "Sofia", postcode: "1000" });
	await expect(loggedInPage).toHaveURL(/\/orders\/\d+\?placed=1/);
	
	await new OrderPage(loggedInPage).expectConfirmation(freshBook.title, "€17.33");
	await cart.open();
	await cart.expectEmpty();
});

test("A6 a guest signs in and returns to the protected cart", async ({ page, login, customer }) => {
	await page.goto("/cart");
	await expect(page).toHaveURL(/login\?returnTo=%2Fcart/);
	await login.login(customer.email, customer.password);
	await expect(page).toHaveURL(/\/cart$/);
	await expect(page.getByTestId("empty-cart")).toBeVisible();
});

test("A4 wrong credentials show an error and keep the visitor signed out", async ({ page, login }) => {
	await login.open();
	await login.login("absent@booknest.test", "WrongPass123!");
	await expect(page.getByRole("status")).toHaveText("Invalid email or password");
	await expect(page).toHaveURL(/\/login$/);
});

