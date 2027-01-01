import { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import * as Action from "@/store/action/subadmin";
import { useToast } from "@/hooks/use-toast";
import { SubAdmin, SubAdminFormData } from "../types";

export const useSubAdmins = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [subAdmins, setSubAdmins] = useState<SubAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resendingId, setResendingId] = useState<string | number | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const fetchSubAdmins = useCallback(async () => {
    try {
      setLoading(true);
      const resData = await (dispatch(Action.sub_admin_list({}) as any) as any);
      if (isMounted.current && resData?.status === 200) {
        setSubAdmins(resData?.data?.data || []);
      }
    } catch (error) {
      console.error("Error fetching sub-admins:", error);
    } finally {
      if (isMounted.current) {
        setLoading(false);
      }
    }
  }, [dispatch]);

  useEffect(() => {
    fetchSubAdmins();
  }, [fetchSubAdmins]);

  const saveSubAdmin = async (formData: SubAdminFormData, isEdit: boolean): Promise<boolean> => {
    try {
      setSubmitting(true);
      const actionToCall = isEdit ? Action.sub_admin_update : Action.sub_admin_register;
      const resData = await (dispatch(actionToCall(formData) as any) as any);

      if (resData?.status === 200 || resData?.status === 201) {
        toast({
          title: "Success",
          description:
            resData?.data?.message ||
            (isEdit ? "Sub-Admin updated successfully" : "Sub-Admin created successfully"),
        });
        await fetchSubAdmins();
        return true;
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to save sub-admin",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while saving sub-admin",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) {
        setSubmitting(false);
      }
    }
  };

  const deleteSubAdmin = async (id: string | number): Promise<boolean> => {
    try {
      const resData = await (dispatch(Action.sub_admin_delete({ id }) as any) as any);
      if (resData?.status === 200) {
        toast({
          title: "Success",
          description: resData?.data?.message || "Sub-Admin deleted successfully",
        });
        await fetchSubAdmins();
        return true;
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to delete sub-admin",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while deleting sub-admin",
        variant: "destructive",
      });
      return false;
    }
  };

  const resendCredentials = async (id: string | number): Promise<boolean> => {
    try {
      setResendingId(id);
      const resData = await (dispatch(Action.subadmin_credentials_resend({ id }) as any) as any);
      if (resData?.status === 200) {
        toast({
          title: "Credentials Sent",
          description: resData?.data?.message || "Login credentials emailed successfully",
        });
        return true;
      } else {
        toast({
          title: "Error",
          description: resData?.message || "Failed to resend credentials",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resend credentials",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) {
        setResendingId(null);
      }
    }
  };

  const subAdminStatusUpdateApi = useCallback(
    (payload: any) => dispatch(Action.sub_admin_status_update(payload) as any),
    [dispatch]
  );

  return {
    subAdmins,
    loading,
    submitting,
    resendingId,
    refreshSubAdmins: fetchSubAdmins,
    saveSubAdmin,
    deleteSubAdmin,
    resendCredentials,
    subAdminStatusUpdateApi,
  };
};
