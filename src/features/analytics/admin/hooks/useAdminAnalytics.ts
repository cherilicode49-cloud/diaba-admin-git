import { useQuery } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";

export interface AdminDashboardStatsResponse {
  total_revenue: {
    value: number;
    currency: string;
    growth: string;
    yiwugo_share: number;
    manual_share: number;
  };
  total_products: {
    total: number;
    manual: number;
    bulk: number;
    yiwugo: number;
  };
  total_vendors: {
    total: number;
    verified: number;
    pending: number;
    growth: string;
  };
  total_customers: {
    total: number;
    active_30d: number;
    growth: string;
  };
  total_orders: {
    total: number;
    completed: number;
    pending: number;
    in_progress: number;
  };
}

export const ADMIN_DASHBOARD_STATS_KEY = ["admin", "dashboard", "stats"] as const;

export const useAdminDashboardStats = () => {
  return useQuery<AdminDashboardStatsResponse>({
    queryKey: ADMIN_DASHBOARD_STATS_KEY,
    queryFn: async () => {
      const res = await apiClient.get(ENDPOINTS.DASHBOARD.ADMIN_STATS);
      return res.data?.data ?? res.data;
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });
};

export type DashboardPeriod = "24h" | "7d" | "month" | "year";

export interface ProductGraphPoint {
  label: string;
  yiwugo: number;
  manual_bulk: number;
}

export const useAdminProductsGraph = (period: DashboardPeriod) => {
  return useQuery<ProductGraphPoint[]>({
    queryKey: ["admin", "dashboard", "products-graph", period],
    queryFn: async () => {
      const res = await apiClient.get(ENDPOINTS.DASHBOARD.ADMIN_PRODUCTS_GRAPH, {
        params: { period },
      });
      const raw = res.data?.data ?? res.data;
      return Array.isArray(raw) ? raw : [];
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });
};

export interface OrderGraphPoint {
  label: string;
  orders: number;
  revenue: number;
}

export const useAdminOrdersGraph = (period: DashboardPeriod) => {
  return useQuery<OrderGraphPoint[]>({
    queryKey: ["admin", "dashboard", "orders-graph", period],
    queryFn: async () => {
      const res = await apiClient.get(ENDPOINTS.DASHBOARD.ADMIN_ORDERS_GRAPH, {
        params: { period },
      });
      const raw = res.data?.data ?? res.data;
      return Array.isArray(raw) ? raw : [];
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });
};

export interface CustomerGraphPoint {
  label: string;
  customers: number;
}

export const useAdminCustomersGraph = (period: DashboardPeriod) => {
  return useQuery<CustomerGraphPoint[]>({
    queryKey: ["admin", "dashboard", "customers-graph", period],
    queryFn: async () => {
      const res = await apiClient.get(ENDPOINTS.DASHBOARD.ADMIN_CUSTOMERS_GRAPH, {
        params: { period },
      });
      const raw = res.data?.data ?? res.data;
      return Array.isArray(raw) ? raw : [];
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });
};

export interface VendorGraphPoint {
  label: string;
  new_vendors: number;
  active_vendors: number;
}

export const useAdminVendorsGraph = (period: DashboardPeriod) => {
  return useQuery<VendorGraphPoint[]>({
    queryKey: ["admin", "dashboard", "vendors-graph", period],
    queryFn: async () => {
      const res = await apiClient.get(ENDPOINTS.DASHBOARD.ADMIN_VENDORS_GRAPH, {
        params: { period },
      });
      const raw = res.data?.data ?? res.data;
      return Array.isArray(raw) ? raw : [];
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });
};

export interface AdminOverviewListsResponse {
  top_vendors: Array<{
    rank: number;
    name: string;
    location: string;
    products: number;
    orders: number;
    revenue: number;
    share: number;
  }>;
  sales_ratio: Array<{
    name: string;
    value: number;
    amount: number;
    orders: number;
  }>;
  order_status_breakdown: Array<{
    label: string;
    count: number;
    percentage: number;
  }>;
  top_categories: Array<{
    name: string;
    orders: number;
    revenue: number;
    share: number;
  }>;
  last_orders: Array<{
    order_id: string;
    customer: string;
    amount: number;
    currency: string;
    status: string;
    time: string;
  }>;
  last_chat_issues: Array<{
    id: number;
    customer: string;
    issue: string;
    agent: string;
    status: string;
  }>;
}

export const useAdminOverviewLists = () => {
  return useQuery<AdminOverviewListsResponse>({
    queryKey: ["admin", "dashboard", "overview-lists"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.DASHBOARD.ADMIN_OVERVIEW_LISTS, {});
      return res.data?.data ?? res.data;
    },
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });
};

// Legacy admin analytics hook stubbed (old APIs disabled) so AdminReportsAnalytics continues to render safely
export const useAdminAnalytics = () => ({
  loading: false,
  revenueData: [],
  orderStatusData: [],
  categoryData: [],
  topVendors: [],
  kpis: { totalRevenue: 0, totalOrders: 0, activeVendors: 0, liveProducts: 0 },
  refresh: () => {},
});
