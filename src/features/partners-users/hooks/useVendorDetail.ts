import { useQuery } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";

export const fetchVendorDetailApi = async (vendorId: number | string) => {
  const res = await apiClient.post(ENDPOINTS.VENDORS.DETAIL, { vendor: vendorId });
  return res?.data;
};

export const fetchVendorOrdersApi = async (vendorId: number | string) => {
  const res = await apiClient.post(ENDPOINTS.VENDORS.ORDER_LIST, { vendor: vendorId });
  return res?.data;
};

export const fetchVendorProductsApi = async (vendorId: number | string) => {
  const res = await apiClient.post(ENDPOINTS.VENDORS.PRODUCT_LIST, { vendor: vendorId });
  return res?.data;
};

export const fetchVendorFinancialsApi = async (vendorId: number | string) => {
  const [incomeRes, payoutRes, pendingRes] = await Promise.all([
    apiClient.post(ENDPOINTS.VENDORS.TOTAL_INCOME, { vendor: vendorId }).catch(() => null),
    apiClient.post(ENDPOINTS.VENDORS.TOTAL_PAYOUT, { vendor: vendorId }).catch(() => null),
    apiClient.post(ENDPOINTS.VENDORS.PENDING_PAYMENT, { vendor: vendorId }).catch(() => null),
  ]);

  return {
    income: incomeRes?.data || null,
    payout: payoutRes?.data || null,
    pending: pendingRes?.data || null,
  };
};

export const useVendorDetail = (vendorId: number | string | undefined) => {
  const detailQuery = useQuery({
    queryKey: ["partners-users", "vendor-detail", vendorId],
    queryFn: () => fetchVendorDetailApi(vendorId!),
    enabled: !!vendorId,
    staleTime: 1000 * 60 * 3,
  });

  const ordersQuery = useQuery({
    queryKey: ["partners-users", "vendor-orders", vendorId],
    queryFn: () => fetchVendorOrdersApi(vendorId!),
    enabled: !!vendorId,
    staleTime: 1000 * 60 * 3,
  });

  const productsQuery = useQuery({
    queryKey: ["partners-users", "vendor-products", vendorId],
    queryFn: () => fetchVendorProductsApi(vendorId!),
    enabled: !!vendorId,
    staleTime: 1000 * 60 * 3,
  });

  const financialsQuery = useQuery({
    queryKey: ["partners-users", "vendor-financials", vendorId],
    queryFn: () => fetchVendorFinancialsApi(vendorId!),
    enabled: !!vendorId,
    staleTime: 1000 * 60 * 3,
  });

  const isLoading =
    detailQuery.isLoading ||
    ordersQuery.isLoading ||
    productsQuery.isLoading ||
    financialsQuery.isLoading;

  return {
    vendorDetails: detailQuery.data?.data || detailQuery.data || null,
    orders: ordersQuery.data?.data || ordersQuery.data || [],
    products: productsQuery.data?.data || productsQuery.data || [],
    financials: financialsQuery.data || null,
    isLoading,
    isError: detailQuery.isError,
    refetchAll: () => {
      detailQuery.refetch();
      ordersQuery.refetch();
      productsQuery.refetch();
      financialsQuery.refetch();
    },
    fetchVendorDetailApi,
  };
};
