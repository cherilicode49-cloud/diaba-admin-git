import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export interface SubCategoryListParams {
  search_key?: string;
  category_id?: string | number;
  page_number?: number;
  row_data?: number;
}

export const useSubCategories = (params: SubCategoryListParams = {}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch subcategories list
  const subCategoriesQuery = useQuery({
    queryKey: ["control-panel", "subcategories", params],
    queryFn: async () => {
      const payload: Record<string, any> = {
        page_number: params.page_number ?? 1,
        row_data: params.row_data ?? 10,
        search_key: params.search_key ?? "",
      };
      if (params.category_id && params.category_id !== "all") {
        payload.category_id = String(params.category_id);
        payload.category = String(params.category_id);
      }
      const res = await apiClient.post(ENDPOINTS.MASTERS.SUBCATEGORY_LIST, payload);
      const list = res.data?.data || [];
      const total =
        res.data?.total ??
        res.data?.total_records ??
        res.data?.total_data ??
        list.length;
      return { list, total };
    },
  });

  // 2. Fetch categories for parent selection
  const categoriesQuery = useQuery({
    queryKey: ["control-panel", "categories"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_LIST);
      return res.data?.data || [];
    },
  });

  // 3. Create subcategory
  const createSubCategoryMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.SUBCATEGORY_CREATE, formData);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "subcategories"] });
      toast({
        title: "Success",
        description: data?.message || "Subcategory created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to create subcategory",
        variant: "destructive",
      });
    },
  });

  // 4. Update subcategory
  const updateSubCategoryMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.SUBCATEGORY_UPDATE, formData);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "subcategories"] });
      toast({
        title: "Success",
        description: data?.message || "Subcategory updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to update subcategory",
        variant: "destructive",
      });
    },
  });

  // 5. Delete subcategory
  const deleteSubCategoryMutation = useMutation({
    mutationFn: async (id: number | string) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.SUBCATEGORY_DELETE, { id });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "subcategories"] });
      toast({
        title: "Success",
        description: data?.message || "Subcategory deleted successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to delete subcategory",
        variant: "destructive",
      });
    },
  });

  // 6. Update status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number | string; status: string }) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.SUBCATEGORY_STATUS_UPDATE, {
        id,
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "subcategories"] });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to update status",
        variant: "destructive",
      });
    },
  });

  // Direct API wrappers for StatusCell and DeleteCell
  const updateSubCategoryStatusApi = useCallback(
    async (payload: any) => {
      try {
        const res = await apiClient.post(
          ENDPOINTS.MASTERS.SUBCATEGORY_STATUS_UPDATE,
          payload
        );
        queryClient.invalidateQueries({ queryKey: ["control-panel", "subcategories"] });
        return res;
      } catch (err: any) {
        return (
          err?.response || {
            status: 500,
            message: err?.message || "Failed to update status",
          }
        );
      }
    },
    [queryClient]
  );

  const deleteSubCategoryApi = useCallback(
    async (payload: any) => {
      try {
        const res = await apiClient.post(
          ENDPOINTS.MASTERS.SUBCATEGORY_DELETE,
          payload
        );
        queryClient.invalidateQueries({ queryKey: ["control-panel", "subcategories"] });
        return res;
      } catch (err: any) {
        return (
          err?.response || {
            status: 500,
            message: err?.message || "Failed to delete subcategory",
          }
        );
      }
    },
    [queryClient]
  );

  return {
    subCategories: subCategoriesQuery.data?.list || [],
    totalRecords: subCategoriesQuery.data?.total || 0,
    categories: categoriesQuery.data || [],
    isLoading: subCategoriesQuery.isLoading,
    isFetching: subCategoriesQuery.isFetching,
    refetch: subCategoriesQuery.refetch,
    createSubCategory: createSubCategoryMutation.mutateAsync,
    updateSubCategory: updateSubCategoryMutation.mutateAsync,
    deleteSubCategory: deleteSubCategoryMutation.mutateAsync,
    updateStatus: updateStatusMutation.mutateAsync,
    updateSubCategoryStatusApi,
    deleteSubCategoryApi,
    isCreating: createSubCategoryMutation.isPending,
    isUpdating: updateSubCategoryMutation.isPending,
    isDeleting: deleteSubCategoryMutation.isPending,
  };
};

export default useSubCategories;
