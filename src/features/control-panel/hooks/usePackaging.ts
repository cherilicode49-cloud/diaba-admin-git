import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export const usePackaging = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch packaging list
  const packagingQuery = useQuery({
    queryKey: ["control-panel", "packaging"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PACKAGING_BY_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Create packaging
  const createPackagingMutation = useMutation({
    mutationFn: async (payload: { product_packaging: string }) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PACKAGING_BY_CREATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "packaging"] });
      toast({
        title: "Success",
        description: data?.message || "Packaging option created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to create packaging option",
        variant: "destructive",
      });
    },
  });

  // 3. Update packaging
  const updatePackagingMutation = useMutation({
    mutationFn: async (payload: { id: number | string; product_packaging: string }) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PACKAGING_BY_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "packaging"] });
      toast({
        title: "Success",
        description: data?.message || "Packaging option updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to update packaging option",
        variant: "destructive",
      });
    },
  });

  return {
    packagingList: packagingQuery.data || [],
    isLoading: packagingQuery.isLoading,
    isFetching: packagingQuery.isFetching,
    refetch: packagingQuery.refetch,
    createPackaging: createPackagingMutation.mutateAsync,
    updatePackaging: updatePackagingMutation.mutateAsync,
    isCreating: createPackagingMutation.isPending,
    isUpdating: updatePackagingMutation.isPending,
  };
};

export default usePackaging;
