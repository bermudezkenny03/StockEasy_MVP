export type Supplier = {
  id: number;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  created_at?: string;
};

export type SupplierInput = {
  name: string;
  contact_name?: string | null;
  phone?: string | null;
  email?: string | null;
};
