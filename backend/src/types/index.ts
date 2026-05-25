// User Types
export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string | null;
  created_at: Date;
}

export interface UserProfile {
  id: number;
  email: string;
  name?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name?: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

// Catalog Types
export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at?: Date | string;
}

export interface Supplier {
  id: number;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  created_at?: Date | string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string | null;
}

export type UpdateCategoryRequest = Partial<CreateCategoryRequest>;

export interface CreateSupplierRequest {
  name: string;
  contact_name?: string | null;
  phone?: string | null;
  email?: string | null;
}

export type UpdateSupplierRequest = Partial<CreateSupplierRequest>;

// Product Types
export interface Product {
  id: number;
  code: string;
  name: string;
  category_id: number;
  supplier_id: number | null;
  category: string;
  supplier: string;
  quantity: number;
  min_stock: number;
  price: number;
  created_at?: Date | string;
  updated_at?: Date | string;
}

export interface CreateProductRequest {
  name: string;
  category_id: number;
  supplier_id?: number | null;
  quantity?: number;
  min_stock?: number;
  price?: number;
}

export type UpdateProductRequest = Partial<CreateProductRequest>;

export type MovementType = 'entrada' | 'salida' | 'ajuste';

// Movement Types
export interface Movement {
  id: number;
  product_id: number;
  user_id: number | null;
  type: MovementType;
  quantity: number;
  note: string;
  date: Date | string;
  created_at: Date | string;
  product_name?: string;
  user_email?: string | null;
}

export interface CreateMovementRequest {
  product_id: number;
  type: MovementType;
  quantity: number;
  note?: string;
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Request with User Info
export interface AuthenticatedRequest {
  userId: number;
  userEmail: string;
}
