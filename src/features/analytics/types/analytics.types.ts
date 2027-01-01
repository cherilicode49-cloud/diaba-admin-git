export type DateRangePreset = "today" | "7d" | "30d" | "this_month" | "last_month" | "year" | "all";

export interface KpiMetric {
  title: string;
  value: string | number;
  change?: number;
  trend?: "up" | "down" | "neutral";
  subtitle?: string;
  icon?: string;
  color?: string;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  orders?: number;
  growth?: number;
}

export interface StatusDistributionPoint {
  name: string;
  count: number;
  percentage?: string;
  color: string;
  value?: number;
}

export interface CategoryBreakdownPoint {
  category: string;
  count: number;
  revenue: number;
  color?: string;
}

export interface TopVendorPoint {
  name: string;
  products: number;
  revenue: number;
  rating: string | number;
  orders?: number;
}

export interface AdminAnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  totalVendors: number;
  approvedVendors: number;
  pendingVendors: number;
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  totalCustomers: number;
  monthlyRevenue: MonthlyRevenuePoint[];
  orderStatusDistribution: StatusDistributionPoint[];
  categoryBreakdown: CategoryBreakdownPoint[];
  topVendors: TopVendorPoint[];
  recentActivity?: any[];
}

export interface VendorAnalyticsData {
  totalRevenue: number | string;
  totalOrders: number;
  pendingOrders: number;
  productsListed: number;
  approvedProducts: number;
  pendingVerification: number;
  monthlyPerformance: any[];
  orderStatusData: any[];
  topProducts: any[];
  topVariants: any[];
  productVerification: any[];
  recentOrders: any[];
}
