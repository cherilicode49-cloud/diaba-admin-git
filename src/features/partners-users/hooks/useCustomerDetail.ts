import { useQuery } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";

export const fetchCustomerDetailApi = async (id: number | string) => {
  const res = await apiClient.post(ENDPOINTS.CUSTOMERS.DETAIL, { id: Number(id) });
  return res?.data;
};

export const useCustomerDetail = (id: number | string | undefined) => {
  const query = useQuery({
    queryKey: ["partners-users", "customer-detail", id],
    queryFn: () => fetchCustomerDetailApi(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 3, // 3 minutes
  });

  return {
    customerData: query.data || null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    fetchCustomerDetailApi,
  };
};
