import * as XLSX from "xlsx";

export interface PaymentEntry {
  id: number;
  vendor_name?: string;
  vendor_email?: string;
  vendor_mobile?: string;
  payment_type: "Pay" | "Paid";
  currency: string;
  amount: string;
  remaining_amount: string;
  description: string;
  created_at: string;
  vendor: number;
}

export interface NewPaymentForm {
  currency: string;
  amount: string;
  description: string;
}

export interface VendorDetail {
  id?: number | string;
  company_name?: string;
  category_name?: string;
  city?: string;
  country?: string;
  created_at?: string;
  company_start_date?: string;
  total_employee?: string | number;
  production_capacity?: string | number;
  office_address?: string;
  phone_number?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  [key: string]: any;
}

export interface OrderProduct {
  product_id: string | number;
  product_name: string;
  product_code: string;
  status: string;
  price_per_unit: number;
  vendor_price_per_unit: number;
  quantity: number;
  total: number;
  vendor_total: number;
  line_profit: number;
}

export interface OrderItem {
  order_id: string;
  payment_id: string;
  order_status?: string;
  payment_type?: string;
  shipping_via?: string;
  created_at: string;
  grand_total: number;
  vendor_total: number;
  customer: {
    name?: string;
    email?: string;
    phone_number?: string;
  };
  products: OrderProduct[];
  [key: string]: any;
}

export interface VariantAnalyticsItem {
  productId: string | number;
  productName: string;
  categoryName?: string;
  subcategoryName?: string;
  modelId: string | number;
  modelName: string;
  variantId: string | number;
  variantName: string;
  customerPrice: number;
  vendorPrice: number;
  profitMargin: number;
  profitMarginPercent: number;
  quantity: number;
  status: string;
  image?: string;
}

export interface AnalyticsData {
  totalProducts: number;
  activeProducts: number;
  totalVariants: number;
  avgProfitMargin: number;
  totalCustomerPrice: number;
  totalVendorPrice: number;
  orderAnalytics: {
    totalOrders: number;
    totalRevenue: number;
    variantSales: Record<string, any>;
  };
  variantAnalytics: VariantAnalyticsItem[];
  bestsellingVariants: any[];
  variantLookup: Record<string, any>;
  categories: string[];
  subcategories: string[];
  chartData: any[];
}

export const formatCFA = (amount: number | string): string => {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(num)) return "XOF 0";
  return `XOF ${num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const exportToExcel = (data: any[], filename: string) => {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${filename}.xlsx`);
};
