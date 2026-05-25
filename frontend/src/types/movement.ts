export type MovementType = 'entrada' | 'salida' | 'ajuste';

export type Movement = {
  id: number;
  product_id: number;
  user_id?: number | null;
  type: MovementType;
  quantity: number;
  note: string;
  date?: string;
  created_at: string;
  product_name: string;
  user_email?: string | null;
};

export type MovementInput = {
  product_id: number;
  type: MovementType;
  quantity: number;
  note?: string;
};
