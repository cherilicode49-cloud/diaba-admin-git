import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { InfluencerItem, InfluencerFormData } from "../types/partners.types";

export const updateInfluencerStatusApi = async (payload: { id: number | string; status: string }) => {
  const res = await apiClient.post(ENDPOINTS.MARKETING.INFLUENCER_STATUS_UPDATE, payload);
  return res;
};

export const useInfluencers = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch Influencers list
  const influencersQuery = useQuery<InfluencerItem[]>({
    queryKey: ["partners-users", "influencers"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.INFLUENCER_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Register Influencer
  const createInfluencerMutation = useMutation({
    mutationFn: async (payload: InfluencerFormData) => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.INFLUENCER_REGISTER, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["partners-users", "influencers"] });
      toast({
        title: "Success",
        description: data?.message || "Influencer registered successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to register influencer",
        variant: "destructive",
      });
    },
  });

  // 3. Update Influencer
  const updateInfluencerMutation = useMutation({
    mutationFn: async (payload: InfluencerFormData) => {
      const res = await apiClient.post(ENDPOINTS.MARKETING.INFLUENCER_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["partners-users", "influencers"] });
      toast({
        title: "Success",
        description: data?.message || "Influencer updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to update influencer",
        variant: "destructive",
      });
    },
  });

  return {
    influencers: influencersQuery.data || [],
    isLoading: influencersQuery.isLoading,
    isError: influencersQuery.isError,
    refetch: influencersQuery.refetch,
    createInfluencer: createInfluencerMutation.mutateAsync,
    updateInfluencer: updateInfluencerMutation.mutateAsync,
    isCreating: createInfluencerMutation.isPending,
    isUpdating: updateInfluencerMutation.isPending,
    updateInfluencerStatusApi,
  };
};
