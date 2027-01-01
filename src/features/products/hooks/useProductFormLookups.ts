// src/features/products/hooks/useProductFormLookups.ts
import { useQuery } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";

export const useProductFormLookups = (options?: { categoriesOnly?: boolean }) => {
  const categoriesOnly = options?.categoriesOnly ?? false;

  // 1. Categories
  const categoriesQuery = useQuery({
    queryKey: ["masters", "categories"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_LIST);
      return res.data?.data || [];
    },
    staleTime: 5 * 60 * 1000,
  });

  // 2. Subcategories
  const subcategoriesQuery = useQuery({
    queryKey: ["masters", "subcategories"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.SUBCATEGORY_LIST);
      return res.data?.data || [];
    },
    enabled: !categoriesOnly,
    staleTime: 5 * 60 * 1000,
  });

  // 3. Vendors (names for dropdown)
  const vendorsQuery = useQuery({
    queryKey: ["vendors", "name-list"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.VENDORS.NAME_LIST);
      return res.data?.data || [];
    },
    enabled: !categoriesOnly,
    staleTime: 5 * 60 * 1000,
  });

  // 4. Countries (with currencies)
  const countriesQuery = useQuery({
    queryKey: ["logistics", "countries-currency"],
    queryFn: async () => {
      const res = await apiClient.post(
        ENDPOINTS.LOGISTICS.COUNTRY_WITH_CURRENCY_LIST
      );
      return res.data?.data || [];
    },
    enabled: !categoriesOnly,
    staleTime: 10 * 60 * 1000,
  });

  // 5. Product Tags
  const tagsQuery = useQuery({
    queryKey: ["lookups", "tags"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_LIST, {
        page_number: 1,
        row_data: 500,
      });
      return res.data?.data || [];
    },
    enabled: !categoriesOnly,
    staleTime: 5 * 60 * 1000,
  });

  // 6. Product Types
  const productTypesQuery = useQuery({
    queryKey: ["masters", "product-types"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_LIST);
      return res.data?.data || [];
    },
    enabled: !categoriesOnly,
    staleTime: 5 * 60 * 1000,
  });

  // 7. Packaging By
  const packagingQuery = useQuery({
    queryKey: ["masters", "packaging"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.PACKAGING_BY_LIST);
      return res.data?.data || [];
    },
    enabled: !categoriesOnly,
    staleTime: 5 * 60 * 1000,
  });

  return {
    categories: categoriesQuery.data || [],
    subcategories: subcategoriesQuery.data || [],
    vendors: vendorsQuery.data || [],
    countries: countriesQuery.data || [],
    tags: tagsQuery.data || [],
    refetchTags: tagsQuery.refetch,
    productTypes: productTypesQuery.data || [],
    packagingList: packagingQuery.data || [],
    isLoadingLookups:
      categoriesQuery.isLoading ||
      subcategoriesQuery.isLoading ||
      vendorsQuery.isLoading ||
      countriesQuery.isLoading,
  };
};
