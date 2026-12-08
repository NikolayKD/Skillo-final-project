export interface User {
	id: number;
	name: string;
	email: string;
	role: "admin" | "customer";
}

export interface BookInput {
	title: string;
	author: string;
	genre: string;
	price: number;
	stock: number;
	description?: string;
}

export interface Book extends BookInput {
	id: number;
	rating: number;
	inStock: boolean;
}

export interface CartItem {
	bookId: number;
	title: string;
	price: number;
	quantity: number;
	lineTotal: number;
}

export interface Cart {
	items: CartItem[];
	itemCount: number;
	subtotal: number;
	discountPercent: number;
	discount: number;
	shipping: number;
	total: number;
}

export interface Order extends Cart {
	id: number;
	status: "placed" | "cancelled";
	createdAt: string;
	shippingAddress: { fullName: string; address: string; city: string; postcode: string };
}

export interface ApiResult<T> {
	status: number;
	body: T;
}

export interface ApiErrorBody {
	error: string;
}
