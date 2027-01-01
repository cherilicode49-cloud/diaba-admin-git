// src/features/products/types/pending-approvals.types.ts

export interface PendingProductItem {
  id: number;
  product_name: string;
  product_name_french?: string;
  product_code: string;
  refpro?: string;
  category_name?: string;
  subcategory_name?: string;
  category?: number;
  subcategory?: number;
  product_image_1?: string;
  product_verification: "Pending" | "Approved" | "Rejected" | string;
  status?: string;
  vendor?: number;
  vendor_name?: string;
  email?: string;
  phone_number?: string;
  vendor_country?: string;
  price?: string | number;
  final_price?: string | number;
  currency?: string;
  created_at?: string;
  [key: string]: any;
}

export interface VerificationUpdatePayload {
  id: number | string;
  product_verification: "Approved" | "Rejected";
  reason?: string;
}

export interface PendingProductsParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  category?: string;
  subcategory?: string;
  vendor?: string;
}
