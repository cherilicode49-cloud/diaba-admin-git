import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";

export const useVendorRegistration = () => {
  const { toast } = useToast();
  const [manualError, setManualError] = useState("");

  const registrationMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiClient.post(
        ENDPOINTS.VENDORS.REGISTER,
        formData
      );
      return response.data;
    },
    onSuccess: (data) => {
      toast({
        title: "Registration Submitted",
        description:
          data?.message || "Your vendor registration has been submitted successfully.",
      });
    },
    onError: (err: any) => {
      const errorMsg =
        err?.response?.data?.message || err?.message || "Registration failed";
      toast({
        title: "Registration Failed",
        description: errorMsg,
        variant: "destructive",
      });
    },
  });

  const registerVendor = async (formData: FormData) => {
    setManualError("");
    try {
      const data = await registrationMutation.mutateAsync(formData);
      return { success: true, data };
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message || err?.message || "Registration failed";
      setManualError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const loading = registrationMutation.isPending;
  const error =
    manualError ||
    (registrationMutation.error as any)?.response?.data?.message ||
    (registrationMutation.error as any)?.message ||
    "";

  return {
    loading,
    error,
    setError: setManualError,
    registerVendor,
    registrationMutation,
  };
};

export default useVendorRegistration;
