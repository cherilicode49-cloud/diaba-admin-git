// src/features/products/hooks/useProducts.ts
import { useState, useCallback } from "react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { ProductListItem, ProductListParams } from "../types";

export const useProducts = (defaultVendorId?: string | number) => {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const loadProducts = useCallback(
    async (params: ProductListParams = {}) => {
      setIsLoading(true);
      try {
        const payload: Record<string, any> = {
          page_number: params.page_number ?? 1,
          row_data: params.row_data ?? 10,
          search_key: params.search_key ?? "",
        };

        const vendorId = params.vendor ?? defaultVendorId;
        if (vendorId) {
          payload.vendor = vendorId;
        }
        if (params.product_added_from && params.product_added_from !== "all") {
          payload.product_added_from = params.product_added_from;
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
        if (params.product_verification && params.product_verification !== "all") {
          payload.product_verification = params.product_verification;
        }
        if (params.shipping_via && params.shipping_via !== "all") {
          payload.shipping_via = params.shipping_via;
        }

        // Use vendor product endpoint when vendor context is active
        const endpoint = vendorId
          ? "/vendor_product_admin/"
          : ENDPOINTS.PRODUCTS.LIST;

        const res = await apiClient.post(endpoint, payload);

        if (res?.status === 200 || res?.data) {
          const dataList = res.data?.data || [];
          const count =
            res.data?.total ??
            res.data?.product_count ??
            res.data?.total_records ??
            res.data?.total_data ??
            dataList.length;
          setProducts(dataList);
          setTotalRecords(count);
        }
      } catch (err) {
        console.error("Failed to load products:", err);
        setProducts([]);
        setTotalRecords(0);
      } finally {
        setIsLoading(false);
      }
    },
    [defaultVendorId]
  );

  return {
    products,
    totalRecords,
    isLoading,
    loadProducts,
  };
};

export default useProducts;
