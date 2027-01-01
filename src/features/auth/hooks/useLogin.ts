import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { apiClient, ENDPOINTS, saveAuthTokens, clearAuthTokens } from "@/config/api.config";
import { PROFILE, ROLE, RIGHT } from "@/store/constants";
import {
  findFirstAccessibleModule,
  hasModuleAccess,
} from "@/utils/permissionUtils";

export interface LoginParams {
  email: string;
  password: string;
  userType: "admin" | "vendor" | "customer" | "chatagent" | "subadmin" | string;
}

export interface PasswordChangeParams {
  agent_id: string;
  new_password: string;
  old_password: string;
}

export const useLogin = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const [agentID, setAgentID] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [pendingUserType, setPendingUserType] = useState("");
  const [manualError, setManualError] = useState("");

  // React Query Mutation for Login
  const loginMutation = useMutation({
    mutationFn: async ({ email, password, userType }: LoginParams) => {
      const endpoint =
        userType === "vendor"
          ? ENDPOINTS.AUTH.VENDOR_LOGIN
          : userType === "chatagent"
          ? ENDPOINTS.AUTH.CHAT_AGENT_LOGIN
          : ENDPOINTS.AUTH.ADMIN_LOGIN;

      const response = await apiClient.post(endpoint, {
        email,
        password,
        userType,
      });
      return { responseData: response.data, userType, email, password };
    },
    onSuccess: ({ responseData, userType, email, password }) => {
      // Update Redux Store
      dispatch({ type: PROFILE, payload: responseData?.data });
      dispatch({ type: ROLE, payload: responseData?.data?.role });
      dispatch({ type: RIGHT, payload: responseData?.rights });

      // Save JWT access & refresh tokens
      saveAuthTokens({
        access_token: responseData?.access_token,
        refresh_token: responseData?.refresh_token,
        token: responseData?.token,
      });

      // Save Session Storage (keep user fields + tokens for compatibility)
      sessionStorage.setItem(
        "data",
        JSON.stringify({
          ...(responseData?.data || {}),
          token: responseData?.token,
          access_token: responseData?.access_token,
          refresh_token: responseData?.refresh_token,
        })
      );
      sessionStorage.setItem(
        "loginDetails",
        JSON.stringify({
          email,
          password,
          userType: userType === "vendor" ? "vendor" : "admin",
        })
      );

      if (
        (userType === "vendor" || userType === "chatagent") &&
        (responseData?.first_time_login === true || responseData?.is_first_time === true)
      ) {
        setLoginPassword(password);
        setPendingUserType(userType);
        if (userType === "chatagent") {
          setAgentID(responseData?.data?.id);
        }
        setIsVerified(true);
        return;
      }

      // Determine Role Redirection
      const userRole =
        userType === "vendor" ? responseData?.role : responseData?.data?.role;

      let redirectPath: string;

      if (userType === "chatagent") {
        redirectPath = "/chatbox";
      } else if (userRole === "admin") {
        redirectPath = "/dashboard/admin/dashboard";
      } else if (userRole === "subadmin") {
        const rights = responseData?.rights;
        if (rights && Array.isArray(rights) && rights.length > 0) {
          const hasDashboardAccess = hasModuleAccess(rights, "dashboard");
          if (hasDashboardAccess) {
            redirectPath = "/dashboard/subadmin/dashboard";
          } else {
            const firstAccessible = findFirstAccessibleModule(rights);
            redirectPath = firstAccessible
              ? `/dashboard/subadmin/${firstAccessible}`
              : "/unauthorized";
          }
        } else {
          redirectPath = "/unauthorized";
        }
      } else {
        const from =
          location?.state?.from?.pathname || `/dashboard/${userRole}/dashboard`;
        redirectPath = from;
      }

      navigate(redirectPath, { replace: true });
    },
    onError: (err: any) => {
      console.error("Login mutation error:", err);
    },
  });

  // React Query Mutation for First-Time Password Change (Vendor or Chat Agent)
  const passwordChangeMutation = useMutation({
    mutationFn: async ({ agent_id, new_password, old_password }: PasswordChangeParams) => {
      if (pendingUserType === "vendor") {
        const response = await apiClient.post(ENDPOINTS.AUTH.VENDOR_PASSWORD_UPDATE, {
          current_password: old_password || loginPassword,
          new_password,
          confirm_password: new_password,
        });
        return response.data;
      }

      const response = await apiClient.post(
        ENDPOINTS.AUTH.CHAT_AGENT_PASSWORD_CHANGE,
        {
          agent_id: agent_id || agentID,
          new_password,
          old_password,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      setIsVerified(false);
      if (pendingUserType === "vendor") {
        setPendingUserType("");
        setLoginPassword("");
        clearAuthTokens();
        sessionStorage.removeItem("data");
        sessionStorage.removeItem("loginDetails");
        navigate("/login/vendor", { replace: true });
      }
    },
  });

  const handleLogin = async (params: LoginParams) => {
    setManualError("");
    try {
      const res = await loginMutation.mutateAsync(params);
      return { success: true, data: res };
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message || err?.message || "Login failed";
      setManualError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const handleChangePassword = async (params: PasswordChangeParams) => {
    setManualError("");
    try {
      const res = await passwordChangeMutation.mutateAsync(params);
      return { success: true, data: res };
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message || err?.message || "Password change failed";
      setManualError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const loading = loginMutation.isPending || passwordChangeMutation.isPending;
  const error =
    manualError ||
    (loginMutation.error as any)?.response?.data?.message ||
    (loginMutation.error as any)?.message ||
    (passwordChangeMutation.error as any)?.response?.data?.message ||
    (passwordChangeMutation.error as any)?.message ||
    "";

  return {
    loading,
    error,
    setError: setManualError,
    agentID,
    setAgentID,
    isVerified,
    setIsVerified,
    handleLogin,
    handleChangePassword,
    loginMutation,
    passwordChangeMutation,
  };
};

export default useLogin;
