import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export const useProductTypes = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch product types list
  const productTypesQuery = useQuery({
    queryKey: ["control-panel", "product-types"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Create product type
  const createProductTypeMutation = useMutation({
    mutationFn: async (payload: { product_type: string }) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_CREATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "product-types"] });
      toast({
        title: "Success",
        description: data?.message || "Product type created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to create product type",
        variant: "destructive",
      });
    },
  });

  // 3. Update product type
  const updateProductTypeMutation = useMutation({
    mutationFn: async (payload: { id: number | string; product_type: string }) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "product-types"] });
      toast({
        title: "Success",
        description: data?.message || "Product type updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to update product type",
        variant: "destructive",
      });
    },
  });

  return {
    productTypes: productTypesQuery.data || [],
    isLoading: productTypesQuery.isLoading,
    isFetching: productTypesQuery.isFetching,
    refetch: productTypesQuery.refetch,
    createProductType: createProductTypeMutation.mutateAsync,
    updateProductType: updateProductTypeMutation.mutateAsync,
    isCreating: createProductTypeMutation.isPending,
    isUpdating: updateProductTypeMutation.isPending,
  };
};

export default useProductTypes;
