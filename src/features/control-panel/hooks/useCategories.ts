import { useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export interface CategoryListParams {
  search_key?: string;
  status?: string;
  page_number?: number;
  row_data?: number;
}

export const useCategories = (params: CategoryListParams = {}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch categories list
  const categoriesQuery = useQuery({
    queryKey: ["control-panel", "categories", params],
    queryFn: async () => {
      const payload: Record<string, any> = {
        page_number: params.page_number ?? 1,
        row_data: params.row_data ?? 10,
        search_key: params.search_key ?? "",
      };
      if (params.status && params.status !== "all") {
        payload.status = params.status;
      }
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_LIST, payload);
      const list = res.data?.data || [];
      const total =
        res.data?.total ??
        res.data?.total_records ??
        res.data?.total_data ??
        list.length;
      return { list, total };
    },
  });

  // 2. Create category
  const createCategoryMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_CREATE, formData);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "categories"] });
      toast({
        title: "Success",
        description: data?.message || "Category created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to create category",
        variant: "destructive",
      });
    },
  });

  // 3. Update category
  const updateCategoryMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_UPDATE, formData);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "categories"] });
      toast({
        title: "Success",
        description: data?.message || "Category updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to update category",
        variant: "destructive",
      });
    },
  });

  // 4. Delete category
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: number | string) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_DELETE, { id });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "categories"] });
      toast({
        title: "Success",
        description: data?.message || "Category deleted successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to delete category",
        variant: "destructive",
      });
    },
  });

  // 5. Update status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number | string; status: string }) => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_STATUS_UPDATE, {
        id,
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "categories"] });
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
  const updateCategoryStatusApi = useCallback(
    async (payload: any) => {
      try {
        const res = await apiClient.post(
          ENDPOINTS.MASTERS.CATEGORY_STATUS_UPDATE,
          payload
        );
        queryClient.invalidateQueries({ queryKey: ["control-panel", "categories"] });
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

  const deleteCategoryApi = useCallback(
    async (payload: any) => {
      try {
        const res = await apiClient.post(
          ENDPOINTS.MASTERS.CATEGORY_DELETE,
          payload
        );
        queryClient.invalidateQueries({ queryKey: ["control-panel", "categories"] });
        return res;
      } catch (err: any) {
        return (
          err?.response || {
            status: 500,
            message: err?.message || "Failed to delete category",
          }
        );
      }
    },
    [queryClient]
  );

  return {
    categories: categoriesQuery.data?.list || [],
    totalRecords: categoriesQuery.data?.total || 0,
    isLoading: categoriesQuery.isLoading,
    isFetching: categoriesQuery.isFetching,
    refetch: categoriesQuery.refetch,
    createCategory: createCategoryMutation.mutateAsync,
    updateCategory: updateCategoryMutation.mutateAsync,
    deleteCategory: deleteCategoryMutation.mutateAsync,
    updateStatus: updateStatusMutation.mutateAsync,
    updateCategoryStatusApi,
    deleteCategoryApi,
    isCreating: createCategoryMutation.isPending,
    isUpdating: updateCategoryMutation.isPending,
    isDeleting: deleteCategoryMutation.isPending,
  };
};

export default useCategories;
