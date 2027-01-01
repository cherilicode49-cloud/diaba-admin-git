// src/features/vendor/types/vendor-finance.types.ts

export type VendorPaymentType = "Pay" | "Paid" | string;

export interface VendorPaymentTrackItem {
  id: number;
  payment_type: VendorPaymentType;
  amount: string | number;
  currency: string;
  created_at?: string;
  date?: string;
  remark?: string;
  note?: string;
  description?: string;
  order?: number | string;
  vendor?: number | string;
}

export interface VendorFinanceAnalytics {
  totalPayable: number;
  totalReceived: number;
  totalPending: number;
  currency: string;
}

export interface VendorPaymentTrackParams {
  page_number?: number;
  row_data?: number;
  search_key?: string;
  vendor?: string | number;
  payment_type?: string;
  [key: string]: any;
}
