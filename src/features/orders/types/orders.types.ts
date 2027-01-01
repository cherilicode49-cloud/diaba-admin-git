export type OrderStatusKey =
  | "Confirm"
  | "pending"
  | "In Progress"
  | "Completed"
  | "failed"
  | "inquiry"
  | "container_request";

export interface CustomerInfo {
  name?: string;
  email?: string;
  mobileNumber?: string;
  mobile?: string;
  countryCode?: string;
}

export interface OrderItem {
  id: string | number;
  order_id?: string;
  images?: string[];
  created_at?: string;
  customer?: CustomerInfo;
  name?: string;
  email?: string;
  mobile?: string;
  payment_id?: string;
  payment_type?: string;
  transaction_id?: string;
  cash_status?: string | boolean;
  air_shipping_price?: string | number;
  ship_shipping_price?: string | number;
  express_shipping_price?: string | number;
  currency_name?: string;
  cargo?: {
    cargo_name?: string;
    id?: number | string;
  };
  is_order_track?: boolean;
  total_price?: string | number;
  amount?: string | number;
  order_status?: string;
  status?: string;
  container_id?: string | number;
  container_name?: string;
  order_product?: any[];
}

export interface ContainerRequestItem {
  id: string | number;
  customer_name?: string;
  email?: string;
  countryCode?: string;
  mobileNumber?: string;
  destination_country_name?: string;
  product_type?: {
    id?: number;
    category?: string;
    category_french?: string;
    image?: string;
    status?: string;
  }[];
  transport_type?: string;
  departure_city?: string;
  customer_shipping_mark?: string;
  quantity_cbm?: string | number;
  weight_kg?: string | number;
  volume?: string | number;
  is_fragile?: boolean;
  is_battery?: boolean;
  is_flammable?: boolean;
  is_liquid?: boolean;
  status?: string;
  container_status?: string;
  created_at?: string;
  updated_at?: string;
  customer_note?: string;
  sponsor?: string;
  customer?: number | string;
  destination_country?: number | string;
  order_id?: string;
  user_name?: string;
  user_email?: string;
  user_mobile?: string;
  cargo_name?: string;
  shipping_type?: string;
  amount?: string | number;
  total_price?: string | number;
  currency?: string;
}

export interface DelayNoteItem {
  id: number | string;
  note: string;
  start_at: string;
  end_at: string;
  status?: boolean;
  vendors?: any[];
  vendor_ids?: (number | string)[];
  created_at?: string;
}

export interface OrderTabDef {
  key: OrderStatusKey;
  label: string;
  iconName: string;
}
