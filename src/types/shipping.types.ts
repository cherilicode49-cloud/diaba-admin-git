// types/shipping.types.ts
export interface Country {
  id: number;
  country_calling_code: string;
  country_name: string;
  currency_code: string;
  currency_symbol: string;
  price_by_air?: number | string;
  price_by_ship?: number | string;
  express_shipping?: number | string;
}

export interface ShippingPrice {
  country_id: number;
  price_by_air: string;
  price_by_ship: string;
}

export interface ShippingPriceUpdate {
  prices: ShippingPrice[];
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}
