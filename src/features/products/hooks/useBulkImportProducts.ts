// src/features/products/hooks/useBulkImportProducts.ts
import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { BulkProductItem, BulkProductsParams } from "../types";

export const useBulkImportProducts = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [products, setProducts] = useState<BulkProductItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Load bulk imported products
  const loadBulkProducts = useCallback(
    async (params: BulkProductsParams = {}) => {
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

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.BULK_LIST,
          payload
        );

        if (response.data && response.status === 200) {
          const items = response.data?.data || [];
          const total =
            response.data?.total_records ??
            response.data?.total_bulk_product_count ??
            response.data?.total ??
            items.length;

          setProducts(items);
          setTotalRecords(total);
        } else {
          setProducts([]);
          setTotalRecords(0);
        }
      } catch (error: any) {
        console.error("Error loading bulk imported products:", error);
        setProducts([]);
        setTotalRecords(0);
        toast({
          title: "Failed to Load Bulk Products",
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

  // 2. Delete product mutation
  const deleteProductMutation = useMutation({
    mutationFn: async (id: number | string) => {
      const response = await apiClient.post(ENDPOINTS.PRODUCTS.DELETE, { id });
      return response.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Product Deleted",
        description: data?.message || "Product removed from catalog.",
      });
      queryClient.invalidateQueries({ queryKey: ["products", "bulk-list"] });
    },
    onError: (error: any) => {
      console.error("Error deleting bulk product:", error);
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
    loadBulkProducts,
    deleteProduct: deleteProductMutation.mutateAsync,
    isDeleting: deleteProductMutation.isPending,
  };
};

export default useBulkImportProducts;
