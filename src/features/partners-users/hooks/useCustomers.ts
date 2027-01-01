import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { CustomerItem } from "../types/partners.types";

export const useCustomers = () => {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Fetch countries filter list
  const countriesQuery = useQuery<string[]>({
    queryKey: ["partners-users", "customer-countries"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.CUSTOMERS.FILTER_BY_COUNTRY);
      return res.data?.data || [];
    },
  });

  // 2. Load paginated customer data
  const loadCustomersData = useCallback(async (params: any) => {
    setIsLoading(true);
    try {
      const res = await apiClient.post(ENDPOINTS.CUSTOMERS.LIST, {
        page_number: params.page_number ?? 1,
        row_data: params.row_data ?? 10,
        search_key: params.search_key ?? "",
        country: params.country ?? "",
      });

      if (res?.status === 200) {
        const data = res.data?.data || [];
        const total = res.data?.total_records ?? res.data?.total ?? data.length;
        setCustomers(data);
        setTotalRecords(total);
      }
    } catch (err) {
      console.error("Failed to load customers:", err);
      setCustomers([]);
      setTotalRecords(0);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    customers,
    totalRecords,
    isLoading,
    countries: countriesQuery.data || [],
    loadCustomersData,
    refetchCountries: countriesQuery.refetch,
  };
};
