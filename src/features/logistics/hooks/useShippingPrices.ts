import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { ShippingPricePayload } from "../types/logistics.types";

export const useShippingPrices = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch countries with their shipping prices
  const shippingPricesQuery = useQuery({
    queryKey: ["logistics", "shipping-prices"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_WITH_CURRENCY_LIST);
      const data = res.data?.data || [];
      return data.map((item: any) => ({
        id: item.id,
        country_name: item.country_name || "",
        currency_code: item.currency_code || "",
        currency_symbol: item.currency_symbol || "",
        price_by_air: item.price_by_air ? String(item.price_by_air) : "",
        price_by_ship: item.price_by_ship ? String(item.price_by_ship) : "",
        express_shipping: item.express_shipping ? String(item.express_shipping) : "",
      }));
    },
  });

  // 2. Batch update shipping prices
  const updatePricesMutation = useMutation({
    mutationFn: async (prices: ShippingPricePayload[]) => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.UPDATE_COUNTRY_PRICE_BY, {
        prices,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "shipping-prices"] });
      queryClient.invalidateQueries({ queryKey: ["logistics", "countries"] });
      toast({
        title: "Success",
        description: data?.message || "Shipping prices updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to update shipping prices",
        variant: "destructive",
      });
    },
  });

  return {
    priceData: shippingPricesQuery.data || [],
    isLoading: shippingPricesQuery.isLoading,
    isError: shippingPricesQuery.isError,
    refetch: shippingPricesQuery.refetch,
    updatePrices: updatePricesMutation.mutateAsync,
    isUpdating: updatePricesMutation.isPending,
  };
};
