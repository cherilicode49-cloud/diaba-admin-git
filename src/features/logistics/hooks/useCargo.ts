import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { CargoItem, CargoFormData } from "../types/logistics.types";

export const updateCargoStatusApi = async (payload: { id: number | string; status: string }) => {
  const res = await apiClient.post(ENDPOINTS.LOGISTICS.CARGO_STATUS_UPDATE, payload);
  return res;
};

export const useCargo = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch cargo list
  const cargoQuery = useQuery<CargoItem[]>({
    queryKey: ["logistics", "cargo"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.CARGO_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Fetch countries for dropdown
  const countriesQuery = useQuery({
    queryKey: ["logistics", "countries-selector"],
    queryFn: async () => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_WITH_CURRENCY_LIST);
      return res.data?.data || [];
    },
  });

  // 3. Create Cargo
  const createCargoMutation = useMutation({
    mutationFn: async (payload: CargoFormData) => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.CARGO_CREATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "cargo"] });
      toast({
        title: "Success",
        description: data?.message || "Cargo route created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to create cargo route",
        variant: "destructive",
      });
    },
  });

  // 4. Update Cargo
  const updateCargoMutation = useMutation({
    mutationFn: async (payload: CargoFormData) => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.CARGO_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "cargo"] });
      toast({
        title: "Success",
        description: data?.message || "Cargo route updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to update cargo route",
        variant: "destructive",
      });
    },
  });

  return {
    cargo: cargoQuery.data || [],
    countries: countriesQuery.data || [],
    isLoading: cargoQuery.isLoading,
    isError: cargoQuery.isError,
    refetch: cargoQuery.refetch,
    createCargo: createCargoMutation.mutateAsync,
    updateCargo: updateCargoMutation.mutateAsync,
    isCreating: createCargoMutation.isPending,
    isUpdating: updateCargoMutation.isPending,
    updateCargoStatusApi,
  };
};
