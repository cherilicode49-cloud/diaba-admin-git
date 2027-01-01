import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import {
  AppVersionConfig,
  AppVersionFormData,
  AppVersionPlatform,
} from "../types/administration.types";

export const useAppVersions = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch all app version configurations (Android & iOS)
  const appVersionsQuery = useQuery<AppVersionConfig[]>({
    queryKey: ["administration", "app-versions"],
    queryFn: async () => {
      const res = await apiClient.get<{
        status: boolean;
        message: string;
        data: AppVersionConfig[];
      }>(ENDPOINTS.SETTINGS.APP_VERSIONS);
      return res.data?.data || [];
    },
  });

  // 2. Save / Update app version configuration for a platform
  const saveAppVersionMutation = useMutation({
    mutationFn: async (payload: AppVersionFormData) => {
      const res = await apiClient.post<{
        status: boolean;
        message: string;
        data: AppVersionConfig;
      }>(ENDPOINTS.SETTINGS.APP_VERSIONS, payload);
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["administration", "app-versions"],
      });
      const platformLabel =
        variables.platform === "android" ? "Android" : "iOS";
      toast({
        title: "Settings Saved",
        description:
          data?.message ||
          `${platformLabel} app version settings updated successfully.`,
      });
    },
    onError: (err: any, variables) => {
      const platformLabel =
        variables.platform === "android" ? "Android" : "iOS";
      toast({
        title: "Update Failed",
        description:
          err?.response?.data?.message ||
          err?.message ||
          `Failed to update ${platformLabel} app version settings.`,
        variant: "destructive",
      });
    },
  });

  const configs = appVersionsQuery.data || [];
  const androidConfig =
    configs.find((c) => c.platform?.toLowerCase() === "android") || null;
  const iosConfig =
    configs.find((c) => c.platform?.toLowerCase() === "ios") || null;

  return {
    configs,
    androidConfig,
    iosConfig,
    isLoading: appVersionsQuery.isLoading,
    isError: appVersionsQuery.isError,
    error: appVersionsQuery.error,
    refetch: appVersionsQuery.refetch,
    saveAppVersion: saveAppVersionMutation.mutateAsync,
    isSaving: saveAppVersionMutation.isPending,
  };
};

export default useAppVersions;
