// src/features/vendor/types/vendor-orders.types.ts

export type VendorOrderStatus =
  | "pending"
  | "Processing"
  | "Shipping"
  | "Delivered"
  | "Cancelled";

export interface VendorWarehouseData {
  name?: string;
  phone?: string;
  contact_person?: string;
  building?: string;
  room?: string;
  province?: string;
  street?: string;
  district?: string;
  city?: string;
  postal_code?: string;
}

export interface VendorOrderVariant {
  id: number;
  product_name: string;
  variant_name: string;
  product_code: string;
  model_name?: string;
  quantity: number;
  variant_image?: string;
  vendor_status?: VendorOrderStatus;
}

export interface VendorOrderParent {
  id: number;
  order_id: string;
  payment_type?: string;
  payment_id?: string;
  shipping_price?: string | number;
}

export interface VendorOrderItem {
  id: number;
  order: VendorOrderParent;
  variant: VendorOrderVariant;
  created_at: string;
  warehouse_data?: VendorWarehouseData | null;
  variant_price: string | number;
  quantity: number;
  total_variant_price: string | number;
  vendor_status?: VendorOrderStatus;
}

export interface VendorOrderStatusUpdatePayload {
  variant: number;
  vendor_status: VendorOrderStatus;
  order: number;
}

export interface VendorOrderListParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  vendor?: string | number;
  status?: string;
  [key: string]: any;
}
