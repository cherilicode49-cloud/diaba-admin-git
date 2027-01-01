import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export const useTags = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [tagCount, setTagCount] = useState(0);
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastParams, setLastParams] = useState<any>({ page_number: 1, row_data: 10 });

  // 1. Fetch categories for tag category select
  const categoriesQuery = useQuery({
    queryKey: ["control-panel", "categories"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.MASTERS.CATEGORY_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Fetch tags (called by DataTable with server-side pagination & filter params)
  const fetchTagsData = useCallback(async (params: any) => {
    setLoading(true);
    setLastParams(params);
    try {
      const payload: any = {
        page_number: params.page_number || params.page || 1,
        row_data: params.row_data || params.limit || 10,
      };

      if (params.search_key || params.search) {
        payload.search_key = params.search_key || params.search;
      }
      if (params.category && params.category !== "all") {
        payload.category = params.category;
        payload.category_id = params.category;
      }

      const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_LIST, payload);
      if (res?.status === 200) {
        const data = res.data?.data || [];
        const total =
          res.data?.total_tags ??
          res.data?.total_records ??
          res.data?.total ??
          data.length;
        setTags(data);
        setTagCount(total);
        return { data, total };
      }
      return { data: [], total: 0 };
    } catch (err) {
      console.error("Error fetching tags:", err);
      setTags([]);
      setTagCount(0);
      return { data: [], total: 0 };
    } finally {
      setLoading(false);
    }
  }, []);

  const refetchCurrentTags = useCallback(() => {
    return fetchTagsData(lastParams);
  }, [fetchTagsData, lastParams]);

  // 3. Create Tag
  const createTagMutation = useMutation({
    mutationFn: async (payload: { tag: string; category: string | number }) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_CREATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "tags"] });
      refetchCurrentTags();
      toast({
        title: "Success",
        description: data?.message || "Tag created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to create tag",
        variant: "destructive",
      });
    },
  });

  // 4. Update Tag
  const updateTagMutation = useMutation({
    mutationFn: async (payload: { id: string | number; tag: string; category: string | number }) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "tags"] });
      refetchCurrentTags();
      toast({
        title: "Success",
        description: data?.message || "Tag updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to update tag",
        variant: "destructive",
      });
    },
  });

  // 5. Delete Tag
  const deleteTagMutation = useMutation({
    mutationFn: async (id: string | number) => {
      const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_DELETE, { id });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["control-panel", "tags"] });
      refetchCurrentTags();
      toast({
        title: "Success",
        description: data?.message || "Tag deleted successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || err?.message || "Failed to delete tag",
        variant: "destructive",
      });
    },
  });

  // Direct API wrappers for DeleteCell
  const deleteTagApi = useCallback(
    async (payload: any) => {
      try {
        const res = await apiClient.post(ENDPOINTS.PRODUCTS.TAG_DELETE, payload);
        refetchCurrentTags();
        return res;
      } catch (err: any) {
        return (
          err?.response || {
            status: 500,
            message: err?.message || "Failed to delete tag",
          }
        );
      }
    },
    [refetchCurrentTags]
  );

  return {
    tags,
    tagCount,
    isLoading: loading,
    categories: categoriesQuery.data || [],
    loadTagsData: fetchTagsData,
    refetch: refetchCurrentTags,
    createTag: createTagMutation.mutateAsync,
    updateTag: updateTagMutation.mutateAsync,
    deleteTag: deleteTagMutation.mutateAsync,
    deleteTagApi,
    isCreating: createTagMutation.isPending,
    isUpdating: updateTagMutation.isPending,
    isDeleting: deleteTagMutation.isPending,
  };
};

export default useTags;
