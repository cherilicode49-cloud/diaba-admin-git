// src/features/products/hooks/usePendingApprovals.ts
import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import {
  PendingProductItem,
  VerificationUpdatePayload,
  PendingProductsParams,
} from "../types";

export const usePendingApprovals = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [products, setProducts] = useState<PendingProductItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Load pending products (compatible with DataTable server-side onDataLoad)
  const loadPendingProducts = useCallback(
    async (params: PendingProductsParams = {}) => {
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
        if (params.vendor && params.vendor !== "all") {
          payload.vendor = params.vendor;
        }

        const response = await apiClient.post(
          ENDPOINTS.PRODUCTS.PENDING_VERIFICATION_LIST,
          payload
        );

        if (response.data && response.status === 200) {
          const items = response.data?.data || [];
          const total =
            response.data?.total_pending_product_count ??
            response.data?.total_records ??
            response.data?.total ??
            items.length;

          setProducts(items);
          setTotalRecords(total);
        } else {
          setProducts([]);
          setTotalRecords(0);
        }
      } catch (error: any) {
        console.error("Error loading pending products:", error);
        setProducts([]);
        setTotalRecords(0);
        toast({
          title: "Failed to Load Pending Products",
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

  // 2. Verification update mutation (Approve / Reject)
  const updateVerificationMutation = useMutation({
    mutationFn: async (payload: VerificationUpdatePayload) => {
      const response = await apiClient.post(
        ENDPOINTS.PRODUCTS.VERIFICATION_UPDATE,
        payload
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Product Verification Updated",
        description:
          data?.message ||
          `Product marked as ${variables.product_verification} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["products", "pending"] });
    },
    onError: (error: any) => {
      console.error("Error updating verification:", error);
      toast({
        title: "Verification Update Failed",
        description:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to update verification status.",
        variant: "destructive",
      });
    },
  });

  return {
    products,
    totalRecords,
    isLoading,
    loadPendingProducts,
    updateVerification: updateVerificationMutation.mutateAsync,
    isUpdating: updateVerificationMutation.isPending,
  };
};

export default usePendingApprovals;
