import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { PaymentCargoBanner, PaymentCargoBannerFormData } from "../types";

export const PAYMENT_BANNERS_QUERY_KEY = ["marketing", "payment-banners"] as const;

export const usePaymentBanners = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    data: banners = [],
    isLoading: loading,
    refetch: refreshBanners,
  } = useQuery<PaymentCargoBanner[]>({
    queryKey: PAYMENT_BANNERS_QUERY_KEY,
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_LIST, {});
      return res.data?.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });

  const saveMutation = useMutation({
    mutationFn: async ({
      data,
      isEdit,
    }: {
      data: PaymentCargoBannerFormData;
      isEdit: boolean;
    }) => {
      const payload = new FormData();
      if (data.banner) {
        payload.append("banner", data.banner);
      }
      if (isEdit && data.id) {
        payload.append("id", String(data.id));
      }

      const endpoint = isEdit
        ? ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_UPDATE
        : ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_CREATE;

      const res = await apiClient.post(endpoint, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return { resData: res.data, isEdit };
    },
    onSuccess: ({ resData, isEdit }) => {
      toast({
        title: "Success",
        description:
          resData?.message ||
          (isEdit ? "Banner updated successfully" : "Banner created successfully"),
      });
      queryClient.invalidateQueries({ queryKey: PAYMENT_BANNERS_QUERY_KEY });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || "An error occurred while saving banner",
        variant: "destructive",
      });
    },
  });

  const savePaymentBanner = async (
    data: PaymentCargoBannerFormData,
    isEdit: boolean
  ): Promise<boolean> => {
    try {
      await saveMutation.mutateAsync({ data, isEdit });
      return true;
    } catch {
      return false;
    }
  };

  const paymentCargoBannerUpdateApi = async (data: any) => {
    const res = await apiClient.post(
      ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_UPDATE,
      data
    );
    queryClient.invalidateQueries({ queryKey: PAYMENT_BANNERS_QUERY_KEY });
    return res;
  };

  return {
    banners,
    loading,
    submitting: saveMutation.isPending,
    refreshBanners,
    savePaymentBanner,
    paymentCargoBannerUpdateApi,
  };
};
