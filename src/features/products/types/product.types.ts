// src/features/products/types/product.types.ts

export type ProductVerificationStatus = "Approved" | "Pending" | "Rejected";
export type ProductStatus = "Active" | "Inactive";
export type ShippingVia = "By Air" | "By Ship" | "By Express" | "Air" | "Sea" | "Express" | string;

export interface ProductSpecification {
  key: string;
  key_french?: string;
  value: string;
  value_french?: string;
}

export interface ProductListItem {
  id: number;
  product_name: string;
  product_name_french?: string;
  product_code: string;
  category: number;
  category_name?: string;
  subcategory: number;
  subcategory_name?: string;
  price: number;
  final_price?: string | number;
  discount?: string | number;
  product_image_1?: string | null;
  product_image_2?: string | null;
  product_image_3?: string | null;
  product_image_4?: string | null;
  product_verification: ProductVerificationStatus;
  status: ProductStatus;
  shipping_via?: string;
  unit_of_measure?: string;
  available_country?: number[];
  tag?: number[];
  vendor?: number | null;
  created_at?: string;
  quantity?: string | number;
  min_order_quantity?: string | number;
  max_order_quantity?: string | number;
  refpro?: string;
  product_added_from?: string;
  min_price?: number | string;
  max_price?: number | string;
  length?: number | string;
  width?: number | string;
  height?: number | string;
  weight?: number | string;
  is_inquiry?: boolean | string;
}

export interface ProductVendorListItem {
  id: number;
  price: string | number;
  quantity?: number | null;
  status: string;
  product: number;
  model: number;
  variant: number;
  vendor?: {
    id: number;
    vendor_name: string;
    phone_number?: string;
    email?: string;
  } | null;
}

export interface ProductDetailVariant {
  id: number;
  product: number;
  model: number;
  name: string;
  name_french?: string;
  variant_name_french?: string;
  image?: string | null;
  price: string | number;
  variant_verification?: string;
  status?: string;
  length?: string;
  height?: string;
  width?: string;
  weight?: string;
  carton_length?: string;
  carton_width?: string;
  carton_height?: string;
  carton_weight?: string;
  vendor_list?: ProductVendorListItem[];
}

export interface ProductDetailModel {
  id: number;
  product: number;
  model_name: string;
  name?: string;
  model_name_french?: string;
  model_image?: string | null;
  image?: string | null;
  status?: string;
  variants: ProductDetailVariant[];
}

export interface ProductDetailData {
  id: number;
  category_name?: string;
  category_id?: number;
  category: number;
  subcategory_name?: string;
  subcategory_id?: number;
  subcategory: number;
  product_name: string;
  product_name_french?: string;
  product_code: string;
  product_packaging_value?: string;
  description?: string;
  description_french?: string;
  unit_of_measure?: string;
  material?: string;
  length?: string;
  height?: string;
  width?: string;
  weight?: string;
  color?: string;
  carton_length?: string;
  carton_width?: string;
  carton_height?: string;
  carton_weight?: string;
  available_quantity?: string | number;
  quantity?: string | number;
  min_order_quantity?: string | number;
  max_order_quantity?: string | number;
  product_image_1?: string | null;
  product_image_2?: string | null;
  product_image_3?: string | null;
  product_image_4?: string | null;
  product_image_5?: string | null;
  product_image_6?: string | null;
  product_image_7?: string | null;
  product_image_8?: string | null;
  product_video?: string | null;
  price: number;
  discount?: string | number;
  final_price?: string | number;
  product_verification: ProductVerificationStatus;
  shipping_via?: string;
  refpro?: string;
  reuser?: string;
  status: ProductStatus;
  created_at?: string;
  product_added_from?: string;
  delay_days_air?: number | null;
  delay_days_ship?: number | null;
  delay_days_express?: number | null;
  is_deleted?: boolean;
  is_inquiry?: boolean;
  vendor?: number | null;
  product_type?: number | null;
  product_packaging?: number | null;
  country_of_origin?: number | null;
  available_country?: number[];
  tag?: number[];
  other_data?: any[];
  other_specification?: ProductSpecification[] | string;
}

export interface ProductDetailResponse {
  data: ProductDetailData;
  models: ProductDetailModel[];
}

// ── Form Types for Unified ProductFormPage ────────────────────────────────

export interface PriceTierItem {
  id?: number;
  min_qty: number | string;
  max_qty: number | string;
  price: number | string;
}

export interface VariantFormItem {
  id?: number;
  name: string;
  variant_name_french?: string;
  price: number | string;
  price_tiers?: PriceTierItem[];
  image?: string | null;
  imageFile?: File | null;
  vendor?: number | string | null;
  vendor_price?: number | string | null;
  length?: string;
  width?: string;
  height?: string;
  weight?: string;
  carton_length?: string;
  carton_width?: string;
  carton_height?: string;
  carton_weight?: string;
}

export interface ModelFormItem {
  id?: number;
  name: string;
  model_name_french?: string;
  image?: string | null;
  imageFile?: File | null;
  variants: VariantFormItem[];
}

export interface ProductFormData {
  id?: number;
  // General Info
  product_name: string;
  product_name_french: string;
  category: string | number;
  subcategory: string | number;
  description: string;
  description_french: string;

  // Pricing & Stock
  price: string | number;
  discount: string | number;
  final_price: string | number;
  price_currency: "USD" | "XOF";
  quantity: string | number;
  available_quantity: string | number;
  min_order_quantity: string | number;
  max_order_quantity: string | number;

  // Logistics & Dimensions
  unit_of_measure: string;
  shipping_via: string;
  delay_days_air?: string | number;
  delay_days_ship?: string | number;
  delay_days_express?: string | number;
  length?: string;
  width?: string;
  height?: string;
  weight?: string;
  carton_length?: string;
  carton_width?: string;
  carton_height?: string;
  carton_weight?: string;

  // Taxonomy & Origin
  vendor?: string | number | null;
  country_of_origin?: string | number | null;
  available_country: (number | string)[];
  tag: (number | string)[];
  product_type?: string | number | null;
  product_packaging?: string | number | null;
  product_packaging_value?: string;
  material?: string;
  color?: string;
  refpro?: string;
  reuser?: string;
  is_inquiry: boolean;
  status: ProductStatus;

  // Specifications
  specifications: ProductSpecification[];

  // Gallery Images (1 - 8) & Video
  product_image_1?: string | File | null;
  product_image_2?: string | File | null;
  product_image_3?: string | File | null;
  product_image_4?: string | File | null;
  product_image_5?: string | File | null;
  product_image_6?: string | File | null;
  product_image_7?: string | File | null;
  product_image_8?: string | File | null;
  product_video?: string | File | null;

  // Hierarchical Models & Variants
  models: ModelFormItem[];
}

export interface ProductListParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  category?: string | number;
  subcategory?: string | number;
  status?: string;
  product_verification?: string;
  shipping_via?: string;
  [key: string]: any;
}
