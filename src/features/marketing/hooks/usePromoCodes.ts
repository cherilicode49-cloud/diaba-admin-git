import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { PromoCode, PromoCodeFormData } from "../types";

export const PROMOCODES_QUERY_KEY = ["marketing", "promocodes"] as const;
export const PROMOCODE_INFLUENCERS_QUERY_KEY = ["marketing", "influencers"] as const;

export const usePromoCodes = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    data: promoCodes = [],
    isLoading: loading,
    refetch: refreshPromoCodes,
  } = useQuery<PromoCode[]>({
    queryKey: PROMOCODES_QUERY_KEY,
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.PROMOCODE_LIST, {});
      return res.data?.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });

  const { data: influencers = [] } = useQuery<any[]>({
    queryKey: PROMOCODE_INFLUENCERS_QUERY_KEY,
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.INFLUENCER_LIST, {});
      return res.data?.data || [];
    },
    staleTime: 1000 * 60 * 5,
  });

  const createMutation = useMutation({
    mutationFn: async (data: PromoCodeFormData) => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.PROMOCODE_CREATE, data);
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data?.message || "Promo code created successfully",
      });
      queryClient.invalidateQueries({ queryKey: PROMOCODES_QUERY_KEY });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || "An error occurred while creating promo code",
        variant: "destructive",
      });
    },
  });

  const createPromoCode = async (data: PromoCodeFormData): Promise<boolean> => {
    try {
      await createMutation.mutateAsync(data);
      return true;
    } catch {
      return false;
    }
  };

  return {
    promoCodes,
    influencers,
    loading,
    submitting: createMutation.isPending,
    refreshPromoCodes,
    createPromoCode,
  };
};
