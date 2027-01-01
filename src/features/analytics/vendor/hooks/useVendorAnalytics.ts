import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/config/api.config";
import { useAuth } from "@/contexts/AuthContext";

export const VENDOR_ANALYTICS_QUERY_KEY = ["vendor", "analytics"] as const;

export function useVendorAnalytics() {
  const { user } = useAuth();
  const [orderFilter, setOrderFilter] = useState<string>("all");

  const { data, isLoading: loading, refetch } = useQuery({
    queryKey: VENDOR_ANALYTICS_QUERY_KEY,
    queryFn: async () => {
      const [
        orderStatusRes,
        topProductsRes,
        topVariantsRes,
        recentOrdersRes,
        twelveMonthsRes,
        verificationRes,
        revenueRes,
      ] = await Promise.allSettled([
        apiClient.post("/graph_order_status/", {}),
        apiClient.post("/graph_top_products/", {}),
        apiClient.post("/graph_top_variants/", {}),
        apiClient.post("/graph_recent_orders/", {}),
        apiClient.post("/graph_last_twelve_months_performance/", {}),
        apiClient.post("/graph_product_verification_data/", {}),
        apiClient.post("/vendor_revenue/", {}),
      ]);

      return {
        orderStatusDataState:
          orderStatusRes.status === "fulfilled"
            ? orderStatusRes.value.data?.data || []
            : [],
        topProductsDataState:
          topProductsRes.status === "fulfilled"
            ? topProductsRes.value.data?.data || []
            : [],
        topVariantsDataState:
          topVariantsRes.status === "fulfilled"
            ? topVariantsRes.value.data?.data || []
            : [],
        recentOrdersDataState:
          recentOrdersRes.status === "fulfilled"
            ? recentOrdersRes.value.data?.data || []
            : [],
        monthlySalesData:
          twelveMonthsRes.status === "fulfilled"
            ? twelveMonthsRes.value.data?.data || []
            : [],
        productVerificationDataState:
          verificationRes.status === "fulfilled"
            ? verificationRes.value.data?.data || []
            : [],
        vendorRevenueState:
          revenueRes.status === "fulfilled"
            ? revenueRes.value.data?.data || revenueRes.value.data
            : null,
      };
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const recentOrdersDataState = data?.recentOrdersDataState || [];
  const filteredOrders =
    orderFilter === "all"
      ? recentOrdersDataState
      : recentOrdersDataState.filter(
          (o: any) =>
            String(o.order_status).toLowerCase() === orderFilter.toLowerCase()
        );

  return {
    user,
    loading,
    orderFilter,
    setOrderFilter,
    monthlySalesData: data?.monthlySalesData || [],
    orderStatusDataState: data?.orderStatusDataState || [],
    topProductsDataState: data?.topProductsDataState || [],
    topVariantsDataState: data?.topVariantsDataState || [],
    productVerificationDataState: data?.productVerificationDataState || [],
    recentOrdersDataState: filteredOrders,
    rawRecentOrders: recentOrdersDataState,
    vendorRevenueState: data?.vendorRevenueState || null,
    refreshAnalytics: refetch,
  };
}
