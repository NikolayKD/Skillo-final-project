import { test, expect } from "../../fixtures/test";
import { uniqueEmail, uniqueBook } from "../../test-data/factory";

test("G1 health returns the documented status and body", async ({ api }) => {
	const result = await api.health();
	expect(result.status).toBe(200);
	expect(result.body).toEqual({ status: "ok" });
});

test("G5 registration omits password and rejects a duplicate email", async ({ api }) => {
	const data = { name: "API Customer", email: uniqueEmail(), password: "ApiSecret123!" };
	const first = await api.register(data);
	expect(first.status).toBe(201);
	expect(first.body).toMatchObject({ name: data.name, email: data.email, role: "customer" });
	expect(first.body).not.toHaveProperty("password");
	const duplicate = await api.register({ ...data, email: data.email.toUpperCase() });
	expect(duplicate.status).toBe(409);
	expect(duplicate.body).toMatchObject({ error: "Email is already registered" });
});

test("G2 book management distinguishes unauthenticated and customer callers", async ({ api, customer }) => {
	const input = uniqueBook();
	const anonymous = await api.createBook(input, "");
	expect(anonymous.status).toBe(401);
	expect(anonymous.body).toMatchObject({ error: "Authentication required" });
	const customerDenied = await api.createBook(input, customer.token);
	expect(customerDenied.status).toBe(403);
	expect(customerDenied.body).toMatchObject({ error: "Admin role required" });
});
