// src/features/products/hooks/useProductMutations.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export const useProductMutations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Create Product (Multipart)
  const createProductMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.CREATE, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast({
        title: "Success",
        description: data?.message || "Product created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Creation Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to create product. Please check form values.",
        variant: "destructive",
      });
    },
  });

  // 2. Update Product (Multipart)
  const updateProductMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: number | string; formData: FormData }) => {
      // Append product ID to FormData if not already present
      if (!formData.has("id")) {
        formData.append("id", String(id));
      }
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.UPDATE, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({
        queryKey: ["products", "detail", String(variables.id)],
      });
      toast({
        title: "Success",
        description: data?.message || "Product updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Update Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update product. Please check form values.",
        variant: "destructive",
      });
    },
  });

  // 3. Delete Product
  const deleteProductMutation = useMutation({
    mutationFn: async (id: number | string) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.DELETE, { id });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast({
        title: "Success",
        description: data?.message || "Product deleted successfully",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  // 4. Update Product Status (Active / Inactive)
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number | string; status: string }) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.STATUS_UPDATE, {
        id,
        status,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast({
        title: "Status Updated",
        description: data?.message || "Product status updated successfully",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update status",
        variant: "destructive",
      });
    },
  });

  // 5. Update Verification (Approved / Pending / Rejected)
  const updateVerificationMutation = useMutation({
    mutationFn: async ({
      id,
      product_verification,
    }: {
      id: number | string;
      product_verification: string;
    }) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.VERIFICATION_UPDATE, {
        id,
        product_verification,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast({
        title: "Verification Updated",
        description: data?.message || "Product verification updated",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update verification",
        variant: "destructive",
      });
    },
  });

  return {
    createProduct: createProductMutation.mutateAsync,
    updateProduct: updateProductMutation.mutateAsync,
    deleteProduct: deleteProductMutation.mutateAsync,
    updateStatus: updateStatusMutation.mutateAsync,
    updateVerification: updateVerificationMutation.mutateAsync,
    isCreating: createProductMutation.isPending,
    isUpdating: updateProductMutation.isPending,
    isDeleting: deleteProductMutation.isPending,
    isSubmitting: createProductMutation.isPending || updateProductMutation.isPending,
  };
};
