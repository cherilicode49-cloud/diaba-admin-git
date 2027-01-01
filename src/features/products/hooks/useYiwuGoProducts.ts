// src/features/products/hooks/useYiwuGoProducts.ts
import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { YiwuGoProductItem, YiwuGoProductsParams } from "../types";

export const useYiwuGoProducts = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [products, setProducts] = useState<YiwuGoProductItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Load YiwuGo products
  const loadYiwuGoProducts = useCallback(
    async (params: YiwuGoProductsParams = {}) => {
      setIsLoading(true);
      try {
        const payload: Record<string, any> = {
          page_number: params.page_number || 1,
          row_data: params.row_data || 10,
        };

        if (params.search_key && params.search_key.trim()) {
          payload.search_key = params.search_key.trim();
        }
        if (params.category && params.category !== "all") {
          payload.category = params.category;
        }
        if (params.subcategory && params.subcategory !== "all") {
          payload.subcategory = params.subcategory;
        }
        if (params.status && params.status !== "all") {
          payload.status = params.status;
        }

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.YIWU_GO_LIST,
          payload
        );

        if (response.data && response.status === 200) {
          const items = response.data?.data || [];
          const total =
            response.data?.total_records ??
            response.data?.total_yuwi_go_product_count ??
            response.data?.total_yiwu_go_product_count ??
            response.data?.total_yiwu_go_records ??
            response.data?.total ??
            items.length;

          setProducts(items);
          setTotalRecords(total);
        } else {
          setProducts([]);
          setTotalRecords(0);
        }
      } catch (error: any) {
        console.error("Error loading YiwuGo products:", error);
        setProducts([]);
        setTotalRecords(0);
        toast({
          title: "Failed to Load YiwuGo Products",
          description:
            error?.response?.data?.message ||
            error?.message ||
            "Please check network connection.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast]
  );

  // 2. Toggle status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: number | string;
      status: string;
    }) => {
      const response = await apiClient.post(
        ENDPOINTS.PRODUCTS.STATUS_UPDATE,
        { id, status }
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Status Updated",
        description:
          data?.message || `Product marked as ${variables.status}.`,
      });
      // Optimistic in-memory update
      setProducts((prev) =>
        prev.map((p) =>
          Number(p.id) === Number(variables.id)
            ? { ...p, status: variables.status }
            : p
        )
      );
      queryClient.invalidateQueries({ queryKey: ["products", "yiwugo"] });
    },
    onError: (error: any) => {
      console.error("Error updating product status:", error);
      toast({
        title: "Status Update Failed",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update product status.",
        variant: "destructive",
      });
    },
  });

  // 3. Delete mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (id: number | string) => {
      const response = await apiClient.post(ENDPOINTS.PRODUCTS.DELETE, { id });
      return response.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Product Deleted",
        description: data?.message || "Product removed from YiwuGo catalog.",
      });
      queryClient.invalidateQueries({ queryKey: ["products", "yiwugo"] });
    },
    onError: (error: any) => {
      console.error("Error deleting YiwuGo product:", error);
      toast({
        title: "Delete Failed",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to delete product.",
        variant: "destructive",
      });
    },
  });

  return {
    products,
    totalRecords,
    isLoading,
    loadYiwuGoProducts,
    updateStatus: updateStatusMutation.mutateAsync,
    deleteProduct: deleteProductMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
    isDeleting: deleteProductMutation.isPending,
  };
};

export default useYiwuGoProducts;
