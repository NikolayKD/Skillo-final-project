import type { APIRequestContext } from "@playwright/test";
import type { ApiErrorBody, ApiResult, Book, BookInput, Cart, Order, User } from "../models";

export class BookNestApi {
	constructor(private readonly request: APIRequestContext) {}

	private async call<T>(method: string, path: string, options: { data?: unknown; token?: string } = {}): Promise<ApiResult<T>> {
		const response = await this.request.fetch(path, {
			method,
			data: options.data,
			headers: options.token ? { Authorization: `Bearer ${options.token}` } : undefined,
		});
		const body = response.status() === 204 ? undefined : await response.json();
		return { status: response.status(), body: body as T };
	}

	health() { return this.call<{ status: string }>("GET", "/api/health"); }
	register(data: { name: string; email: string; password: string }) { return this.call<User | ApiErrorBody>("POST", "/api/auth/register", { data }); }
	login(data: { email: string; password: string }) { return this.call<{ token: string; user: User } | ApiErrorBody>("POST", "/api/auth/login", { data }); }
	me(token: string) { return this.call<User | ApiErrorBody>("GET", "/api/auth/me", { token }); }
	books() { return this.call<Book[]>("GET", "/api/books"); }
	book(id: number) { return this.call<Book | ApiErrorBody>("GET", `/api/books/${id}`); }
	createBook(data: BookInput, token: string) { return this.call<Book | ApiErrorBody>("POST", "/api/books", { data, token }); }
	deleteBook(id: number, token: string) { return this.call<undefined | ApiErrorBody>("DELETE", `/api/books/${id}`, { token }); }
	addCartItem(bookId: number, quantity: number, token: string) { return this.call<Cart | ApiErrorBody>("POST", "/api/cart/items", { data: { bookId, quantity }, token }); }
	cart(token: string) { return this.call<Cart | ApiErrorBody>("GET", "/api/cart", { token }); }
	createOrder(data: { shipping: typeof import("../test-data/factory").shippingAddress }, token: string) { return this.call<Order | ApiErrorBody>("POST", "/api/orders", { data, token }); }
}
