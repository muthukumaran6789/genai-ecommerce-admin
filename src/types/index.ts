export interface Product {
  id: string;
  name: string;
  description: string;
  brand: Brand | string;
  price: number;
  unit: string;
  stock: number;
  category: string;
  subcategory: string;
  tags: string[];
  attributes: Record<string, string>;
  nutrition: Nutrition;
  dietaryLabels: string[];
  promotion: Promotion;
  seasonalTags: string[];
  imageUrl?: string;
  isActive: boolean;
}

// API payload structure that matches the backend expectation
export interface ProductApiPayload {
  name: string;
  description: string;
  brand: string; // brand ID
  price: number;
  unit: string;
  stock: number;
  categoryId: string; // category ID
  subcategoryId: string; // subcategory ID
  tags: string[];
  attributes: Record<string, string>;
  nutrition: Nutrition;
  dietaryLabels: string[];
  promotion: Promotion;
  seasonalTags: string[];
  imageUrl?: string;
}

export interface Brand {
  id: string;
  name: string;
  description?: string;
  website?: string;
}

export interface Nutrition {
  calories: number;
  sugar: number;
}

export interface Promotion {
  isOnDiscount: boolean;
  discountPercent: number;
  validTill: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
}

export interface Subcategory {
  _id: string;
  name: string;
  description: string;
  category: Category | string; // Can be populated object or just ID string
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
