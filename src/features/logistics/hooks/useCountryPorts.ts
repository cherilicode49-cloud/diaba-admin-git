import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { CountryPortFormData, CountryPortItem } from "../types/logistics.types";

export const COUNTRY_PORTS_QUERY_KEY = ["logistics", "country-ports"] as const;

export interface CountryPortListParams {
  country_id?: string | number;
  status?: string;
  search_key?: string;
  page_number?: number;
  row_data?: number;
}

export const useCountryPorts = (params: CountryPortListParams = {}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    data: ports = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [...COUNTRY_PORTS_QUERY_KEY, params],
    queryFn: async () => {
      const payload: Record<string, any> = {};
      if (params.country_id) {
        payload.country_id = String(params.country_id);
        payload.country = String(params.country_id);
      }
      if (params.status) payload.status = params.status;
      if (params.search_key) {
        payload.search_key = params.search_key;
        payload.search = params.search_key;
      }
      if (params.page_number) payload.page_number = params.page_number;
      if (params.row_data) payload.row_data = params.row_data;

      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_PORT_LIST, payload);
      const raw = res.data?.data ?? res.data?.results ?? res.data;
      return (Array.isArray(raw) ? raw : []) as CountryPortItem[];
    },
    staleTime: 1000 * 60 * 2,
  });

  const addMutation = useMutation({
    mutationFn: async (formData: CountryPortFormData) => {
      const payload = {
        country: String(formData.country),
        country_id: String(formData.country),
        port_name: formData.port_name,
        port_name_french: formData.port_name_french || "",
        port_code: formData.port_code || "",
        city: formData.city || "",
        is_default: Boolean(formData.is_default),
        status: formData.status || "Active",
      };
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_PORT_ADD, payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data?.message || "Country port added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: COUNTRY_PORTS_QUERY_KEY });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Failed to add country port.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (formData: CountryPortFormData) => {
      const portId = formData.id || formData.port_id;
      const payload = {
        id: portId,
        port_id: portId,
        country_id: String(formData.country),
        country: String(formData.country),
        port_name: formData.port_name,
        port_name_french: formData.port_name_french || "",
        port_code: formData.port_code || "",
        city: formData.city || "",
        is_default: Boolean(formData.is_default),
        status: formData.status || "Active",
      };
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_PORT_UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data?.message || "Country port updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: COUNTRY_PORTS_QUERY_KEY });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Failed to update country port.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (portId: number) => {
      const res = await apiClient.post(ENDPOINTS.LOGISTICS.COUNTRY_PORT_DELETE, {
        id: portId,
        port_id: portId,
      });
      return res.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Success",
        description: data?.message || "Country port deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: COUNTRY_PORTS_QUERY_KEY });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || "Failed to delete country port.",
        variant: "destructive",
      });
    },
  });

  return {
    ports,
    isLoading,
    refetch,
    addPort: addMutation.mutateAsync,
    updatePort: updateMutation.mutateAsync,
    deletePort: deleteMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};
