export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId?: Category | string; // Can be populated object or just ID string
}

export interface Category {
  _id: string;
  name: string;
  description: string;
}

export interface Order {
  _id: string;
  // userId may now be an embedded user object
  userId: User | string | { _id: string; name?: string; username?: string; email?: string };
  // API may return either `items` (new) or `products` (legacy). Keep both optional for compatibility
  items?: Array<{
    productId: Product | string;
    productName?: string;
    quantity: number;
    price: number;
    _id?: string;
  }>;
  products?: Array<{
    productId: Product | string;
    productName?: string;
    quantity: number;
    price: number;
    _id?: string;
  }>;
  totalAmount?: number;
  // Valid order status values
  status?: 'placed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  _id: string;
  // Some APIs use `name`, others `username`
  name?: string;
  username?: string;
  email: string;
}
