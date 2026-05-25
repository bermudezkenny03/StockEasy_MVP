export type Product = {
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
  created_at?: string;
  updated_at?: string;
};

export type ProductInput = {
  name: string;
  category_id: number;
  supplier_id: number | null;
  quantity: number;
  min_stock: number;
  price: number;
};

export type ProductPatch = Partial<ProductInput>;
