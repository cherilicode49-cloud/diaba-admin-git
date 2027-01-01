export interface CargoItem {
  id: number;
  country: string | number;
  country_name?: string;
  cargo_name: string;
  email?: string;
  air_express_address?: string;
  air_express_number?: string;
  air_express_postal_code?: string;
  ship_address?: string;
  ship_number?: string;
  ship_postal_code?: string;
  status: "Active" | "Inactive" | string;
  created_at?: string;
}

export interface CargoFormData {
  id?: number;
  country: string | number;
  cargo_name: string;
  email?: string;
  air_express_address?: string;
  air_express_number?: string;
  air_express_postal_code?: string;
  ship_address?: string;
  ship_number?: string;
  ship_postal_code?: string;
}

export interface WarehouseItem {
  id: number;
  name: string;
  contact_person: string;
  phone: string;
  country: string;
  province?: string;
  city?: string;
  district?: string;
  street?: string;
  building?: string;
  unit?: string;
  room?: string;
  postal_code?: string;
  alternate_phone?: string;
  location_link?: string;
  status: "Active" | "Inactive" | string;
  created_at?: string;
}

export interface WarehouseFormData {
  id?: number;
  name: string;
  contact_person: string;
  phone: string;
  country: string;
  province?: string;
  city?: string;
  district?: string;
  street?: string;
  building?: string;
  unit?: string;
  room?: string;
  postal_code?: string;
  alternate_phone?: string;
  location_link?: string;
}

export interface BankDetail {
  holder_name?: string;
  bank_name?: string;
  account_number?: string;
  branch_name?: string;
  branch_code?: string;
}

export interface CountryItem {
  id: number;
  country_name: string;
  currency_code: string;
  currency_symbol: string;
  country_calling_code: string;
  country_iso_alphaTwo_key?: string;
  cash_limit?: number | string | null;
  bank_detail?: BankDetail;
  status: "Active" | "Inactive" | string;
  price_by_air?: string | number;
  price_by_ship?: string | number;
  express_shipping?: string | number;
}

export interface CountryFormData {
  id?: number | string;
  country_name: string;
  currency_code: string;
  currency_symbol: string;
  country_calling_code: string;
  country_iso_alphaTwo_key: string;
  cash_limit?: number | string | null;
  holder_name?: string;
  bank_name?: string;
  account_number?: string;
  branch_name?: string;
  branch_code?: string;
}

export interface ShippingPriceRow {
  id: number;
  country_name: string;
  currency_code: string;
  currency_symbol: string;
  price_by_air: string;
  price_by_ship: string;
  express_shipping: string;
}

export interface ShippingPricePayload {
  country_id: number;
  price_by_air: string;
  price_by_ship: string;
  express_shipping: string;
}

export interface CountryDeliveryDayDetail {
  id: number;
  country_name: string;
  country_calling_code: string;
  country_iso_alphaTwo_key: string | null;
  currency_code: string;
  currency_symbol: string;
  express_delivery: number;
  air_delivery: number;
  ship_delivery: number;
  country: number;
}

export interface DeliveryDayAvailableCountry {
  id: number;
  country_calling_code: string;
  country_name: string;
  country_iso_alphaTwo_key: string | null;
  currency_code: string;
  currency_symbol: string;
  price_by_air?: string;
  price_by_ship?: string;
  express_shipping?: string;
  status?: string;
}

export interface DeliveryDayDetailFormData {
  id?: number;
  country: string | number;
  country_name?: string;
  express_delivery: number | string;
  air_delivery: number | string;
  ship_delivery: number | string;
}

export interface CountryPortItem {
  id: number;
  country?: number | string;
  country_id?: number | string;
  country_name?: string;
  port_name: string;
  port_name_french?: string;
  port_code?: string;
  city?: string;
  is_default?: boolean;
  status?: "Active" | "Inactive" | string;
}

export interface CountryPortFormData {
  id?: number;
  port_id?: number;
  country: string | number;
  country_id?: string | number;
  port_name: string;
  port_name_french?: string;
  port_code?: string;
  city?: string;
  is_default: boolean;
  status: string;
}


