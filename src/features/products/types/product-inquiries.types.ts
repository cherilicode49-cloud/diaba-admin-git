// src/features/products/types/product-inquiries.types.ts

export interface TransactionDetails {
  id: number;
  payment_type: string;
  payment_id: string;
  reference_id: string;
  total_amount: string;
  currency: string;
  status: string;
  created_at?: string | null;
  is_wallet_transferred?: boolean;
  wallet_transferred_at?: string | null;
  customer?: number;
}

export interface ProductInquiryItem {
  id: number;
  product?: number;
  product_name?: string;
  product_code?: string;
  product_image_1?: string;
  product_link?: string | null;
  inquiry_code?: string;
  customer_name?: string;
  customer_email?: string | null;
  customer_countryCode?: string;
  customer_mobileNumber?: string;
  payment_id?: string;
  reference_id?: string;
  total_amount?: string;
  currency?: string;
  transaction_details?: TransactionDetails;
  images?: string[];
  inquiry_images?: string[];
  full_name?: string;
  email?: string;
  mobile?: string;
  country?: string;
  quantity?: number | string;
  description?: string;
  status: "Pending" | "Closed" | string;
  created_at?: string;
  updated_at?: string;
  user_type?: string;
  is_wallet_transferred?: boolean;
  wallet_transferred_at?: string | null;
  transaction?: number;
  customer?: number;
  [key: string]: any;
}

export interface InquiryStatusUpdatePayload {
  inquiry_id: number | string;
  status: "Pending" | "Closed";
}

export interface ProductInquiryParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
}
