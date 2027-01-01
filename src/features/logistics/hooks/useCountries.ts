import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { CountryItem, CountryFormData } from "../types/logistics.types";

export const useCountries = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch countries list
  const countriesQuery = useQuery<CountryItem[]>({
    queryKey: ["logistics", "countries"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_WITH_CURRENCY_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Create Country
  const createCountryMutation = useMutation({
    mutationFn: async (payload: CountryFormData) => {
      const formatted = {
        country_name: payload.country_name.trim(),
        currency_code: payload.currency_code.trim(),
        currency_symbol: payload.currency_symbol.trim(),
        country_calling_code: payload.country_calling_code.trim(),
        country_iso_alphaTwo_key: payload.country_iso_alphaTwo_key.trim(),
        cash_limit: payload.cash_limit ? Number(payload.cash_limit) : null,
        bank_detail: {
          holder_name: payload.holder_name ? payload.holder_name.trim() : undefined,
          bank_name: payload.bank_name ? payload.bank_name.trim() : undefined,
          account_number: payload.account_number ? payload.account_number.trim() : undefined,
          branch_name: payload.branch_name ? payload.branch_name.trim() : undefined,
          branch_code: payload.branch_code ? payload.branch_code.trim() : undefined,
        },
      };
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.CREATE_COUNTRY_WITH_CURRENCY, formatted);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "countries"] });
      queryClient.invalidateQueries({ queryKey: ["logistics", "countries-selector"] });
      toast({
        title: "Success",
        description: data?.message || "Country created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to create country",
        variant: "destructive",
      });
    },
  });

  // 3. Update Country
  const updateCountryMutation = useMutation({
    mutationFn: async (payload: CountryFormData) => {
      const formatted = {
        id: payload.id,
        country_name: payload.country_name.trim(),
        currency_code: payload.currency_code.trim(),
        currency_symbol: payload.currency_symbol.trim(),
        country_calling_code: payload.country_calling_code.trim(),
        country_iso_alphaTwo_key: payload.country_iso_alphaTwo_key.trim(),
        cash_limit: payload.cash_limit ? Number(payload.cash_limit) : null,
        bank_detail: {
          holder_name: payload.holder_name ? payload.holder_name.trim() : undefined,
          bank_name: payload.bank_name ? payload.bank_name.trim() : undefined,
          account_number: payload.account_number ? payload.account_number.trim() : undefined,
          branch_name: payload.branch_name ? payload.branch_name.trim() : undefined,
          branch_code: payload.branch_code ? payload.branch_code.trim() : undefined,
        },
      };
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.UPDATE_COUNTRY_WITH_CURRENCY, formatted);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "countries"] });
      queryClient.invalidateQueries({ queryKey: ["logistics", "countries-selector"] });
      toast({
        title: "Success",
        description: data?.message || "Country updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to update country",
        variant: "destructive",
      });
    },
  });

  return {
    countries: countriesQuery.data || [],
    isLoading: countriesQuery.isLoading,
    isError: countriesQuery.isError,
    refetch: countriesQuery.refetch,
    createCountry: createCountryMutation.mutateAsync,
    updateCountry: updateCountryMutation.mutateAsync,
    isCreating: createCountryMutation.isPending,
    isUpdating: updateCountryMutation.isPending,
  };
};
