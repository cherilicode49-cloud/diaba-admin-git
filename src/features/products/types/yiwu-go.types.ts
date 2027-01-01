// src/features/products/types/yiwu-go.types.ts

export interface YiwuGoProductItem {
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
  final_price?: string | number;
  currency?: string;
  status: "Active" | "Inactive" | string;
  created_at?: string;
  updated_at?: string;
  source?: string;
  [key: string]: any;
}

export interface YiwuGoProductsParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  category?: string;
  subcategory?: string;
  status?: string;
}
