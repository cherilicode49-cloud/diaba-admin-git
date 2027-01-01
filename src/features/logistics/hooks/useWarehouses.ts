import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { WarehouseItem, WarehouseFormData } from "../types/logistics.types";

export const updateWarehouseStatusApi = async (payload: { id: number | string; status: string }) => {
  const res = await apiClient.post(ENDPOINTS.LOGISTICS.WAREHOUSE_STATUS_UPDATE, payload);
  return res;
};

export const useWarehouses = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch warehouse list
  const warehouseQuery = useQuery<WarehouseItem[]>({
    queryKey: ["logistics", "warehouses"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.WAREHOUSE_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Create Warehouse
  const createWarehouseMutation = useMutation({
    mutationFn: async (payload: WarehouseFormData) => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.WAREHOUSE_CREATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "warehouses"] });
      toast({
        title: "Success",
        description: data?.message || "Warehouse created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to create warehouse",
        variant: "destructive",
      });
    },
  });

  // 3. Update Warehouse
  const updateWarehouseMutation = useMutation({
    mutationFn: async (payload: WarehouseFormData) => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.WAREHOUSE_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "warehouses"] });
      toast({
        title: "Success",
        description: data?.message || "Warehouse updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to update warehouse",
        variant: "destructive",
      });
    },
  });

  return {
    warehouses: warehouseQuery.data || [],
    isLoading: warehouseQuery.isLoading,
    isError: warehouseQuery.isError,
    refetch: warehouseQuery.refetch,
    createWarehouse: createWarehouseMutation.mutateAsync,
    updateWarehouse: updateWarehouseMutation.mutateAsync,
    isCreating: createWarehouseMutation.isPending,
    isUpdating: updateWarehouseMutation.isPending,
    updateWarehouseStatusApi,
  };
};
