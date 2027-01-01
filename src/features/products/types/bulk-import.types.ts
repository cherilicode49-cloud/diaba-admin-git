// src/features/products/types/bulk-import.types.ts

export interface BulkProductItem {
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
  price?: string | number;
  discount?: string | number;
  final_price?: string | number;
  currency?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface BulkProductsParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  category?: string;
  subcategory?: string;
  status?: string;
}
