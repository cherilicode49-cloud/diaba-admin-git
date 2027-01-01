import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { Banner, BannerFormData } from "../types";

export const BANNERS_QUERY_KEY = ["marketing", "banners"] as const;

export const useBanners = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const {
    data: banners = [],
    isLoading: loading,
    refetch: refreshBanners,
  } = useQuery<Banner[]>({
    queryKey: BANNERS_QUERY_KEY,
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.BANNER_LIST, {});
      return res.data?.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });

  const saveMutation = useMutation({
    mutationFn: async (formData: BannerFormData) => {
      const payload = new FormData();
      if (formData.id) payload.append("id", formData.id);
      payload.append("banner_type", formData.banner_type);
      payload.append("language", formData.language);
      payload.append("banner_for", formData.banner_for || "web");
      payload.append("title", formData.title);
      payload.append("status", formData.status);

      if (formData.image) {
        payload.append("image", formData.image);
      }

      const res = await apiClient.post(
        ENDPOINTS.MARKETING.BANNER_CREATE_UPDATE,
        payload,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data;
    },
    onSuccess: async (data) => {
      toast({
        title: "Success",
        description: data?.message || "Banner saved successfully",
      });
      await queryClient.invalidateQueries({ queryKey: BANNERS_QUERY_KEY });
      await refreshBanners();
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

  const saveBanner = async (formData: BannerFormData): Promise<boolean> => {
    try {
      await saveMutation.mutateAsync(formData);
      return true;
    } catch {
      return false;
    }
  };

  return {
    banners,
    loading,
    submitting: saveMutation.isPending,
    refreshBanners,
    saveBanner,
  };
};
