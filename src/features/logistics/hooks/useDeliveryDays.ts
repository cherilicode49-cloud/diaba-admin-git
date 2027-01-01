import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import {
  CountryDeliveryDayDetail,
  DeliveryDayAvailableCountry,
  DeliveryDayDetailFormData,
} from "../types/logistics.types";

export const useDeliveryDays = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch delivery days list
  const deliveryDaysQuery = useQuery<CountryDeliveryDayDetail[]>({
    queryKey: ["logistics", "delivery-days"],
    queryFn: async () => {
      const res = await apiClient.get<{
        data: CountryDeliveryDayDetail[];
        total_count: number;
        message: string;
      }>(ENDPOINTS.LOGISTICS.DELIVERY_DAY_DETAIL_LIST);
      return res.data?.data || [];
    },
  });

  // 2. Fetch available countries for dropdown
  const availableCountriesQuery = useQuery<DeliveryDayAvailableCountry[]>({
    queryKey: ["logistics", "delivery-days-available-countries"],
    queryFn: async () => {
      const res = await apiClient.get<{
        data: DeliveryDayAvailableCountry[];
      }>(ENDPOINTS.LOGISTICS.DELIVERY_DAY_AVAILABLE_COUNTRIES);
      return res.data?.data || [];
    },
  });

  // 3. Create Delivery Day Detail
  const createDeliveryDayMutation = useMutation({
    mutationFn: async (payload: DeliveryDayDetailFormData) => {
      const res = await apiClient.post(
        ENDPOINTS.LOGISTICS.DELIVERY_DAY_DETAIL_ADD,
        {
          country: String(payload.country),
          express_delivery: Number(payload.express_delivery),
          air_delivery: Number(payload.air_delivery),
          ship_delivery: Number(payload.ship_delivery),
        }
      );
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "delivery-days"] });
      queryClient.invalidateQueries({
        queryKey: ["logistics", "delivery-days-available-countries"],
      });
      toast({
        title: "Success",
        description: data?.message || "Delivery schedule created successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to create delivery schedule",
        variant: "destructive",
      });
    },
  });

  // 4. Update Delivery Day Detail
  const updateDeliveryDayMutation = useMutation({
    mutationFn: async (payload: DeliveryDayDetailFormData) => {
      const res = await apiClient.post(
        ENDPOINTS.LOGISTICS.DELIVERY_DAY_DETAIL_UPDATE,
        {
          id: payload.id,
          country: String(payload.country),
          express_delivery: Number(payload.express_delivery),
          air_delivery: Number(payload.air_delivery),
          ship_delivery: Number(payload.ship_delivery),
        }
      );
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["logistics", "delivery-days"] });
      queryClient.invalidateQueries({
        queryKey: ["logistics", "delivery-days-available-countries"],
      });
      toast({
        title: "Success",
        description: data?.message || "Delivery schedule updated successfully!",
      });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update delivery schedule",
        variant: "destructive",
      });
    },
  });

  return {
    deliveryDays: deliveryDaysQuery.data || [],
    availableCountries: availableCountriesQuery.data || [],
    isLoading: deliveryDaysQuery.isLoading || availableCountriesQuery.isLoading,
    isError: deliveryDaysQuery.isError,
    error: deliveryDaysQuery.error,
    refetch: async () => {
      await Promise.all([
        deliveryDaysQuery.refetch(),
        availableCountriesQuery.refetch(),
      ]);
    },
    createDeliveryDay: createDeliveryDayMutation.mutateAsync,
    updateDeliveryDay: updateDeliveryDayMutation.mutateAsync,
    isCreating: createDeliveryDayMutation.isPending,
    isUpdating: updateDeliveryDayMutation.isPending,
  };
};

export default useDeliveryDays;
