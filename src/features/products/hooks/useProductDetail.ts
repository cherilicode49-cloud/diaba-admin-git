// src/features/products/hooks/useProductDetail.ts
import { useQuery } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { ProductDetailResponse } from "../types";

export const useProductDetail = (productId?: number | string) => {
  const isVendor =
    typeof window !== "undefined" &&
    window.location.pathname.includes("/dashboard/vendor/");

  return useQuery<ProductDetailResponse>({
    queryKey: ["products", "detail", isVendor ? "vendor" : "admin", String(productId)],
    queryFn: async () => {
      if (!productId) {
        throw new Error("Product ID is required");
      }
      const endpoint = isVendor
        ? ENDPOINTS.PRODUCTS.VENDOR_DETAIL
        : ENDPOINTS.PRODUCTS.DETAIL;
      const res = await apiClient.post(endpoint, {
        id: Number(productId) || productId,
      });
      return res.data;
    },
    enabled: Boolean(productId),
    staleTime: 30 * 1000,
  });
};
