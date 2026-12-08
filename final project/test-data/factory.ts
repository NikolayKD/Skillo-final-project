import { randomUUID } from "node:crypto";
import type { BookInput } from "../models";

export function uniqueEmail(): string {
	return `qa-${randomUUID()}@booknest.test`;
}

export function uniqueBook(overrides: Partial<BookInput> = {}): BookInput {
	const suffix = randomUUID().slice(0, 8);
	return {
		title: `QA Book ${suffix}`,
		author: "Automation Author",
		genre: "Fiction",
		price: 12.34,
		stock: 8,
		description: "Created for an isolated automated scenario.",
		...overrides,
	};
}

export const shippingAddress = {
	fullName: "BookNest Test Customer",
	address: "1 Test Street",
	city: "Sofia",
	postcode: "1000",
};
