import { useState, useEffect, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import * as Action from "@/store/action/subadmin";
import { useToast } from "@/hooks/use-toast";
import { ModulePermissionsState } from "../types";

const defaultPermissions: ModulePermissionsState = {
  dashboard: { view: false },
  vendor: { view: false, create: false, update: false, delete: false },
  product: { view: false, create: false, update: false, delete: false },
  categories: { view: false, create: false, update: false, delete: false },
  support: { view: false, create: false, update: false, delete: false },
  chatAgent: { view: false, create: false, update: false, delete: false },
  settings: { view: false, create: false, update: false, delete: false },
  order: { view: false },
  user: { view: false },
  tags: { view: false, create: false, update: false, delete: false },
  influencer: { view: false, create: false, update: false, delete: false },
  promocode: { view: false, create: false, update: false, delete: false },
  warehouse: { view: false, create: false, update: false, delete: false },
  cargo: { view: false, create: false, update: false, delete: false },
  country: { view: false, create: false, update: false, delete: false },
  inquiry: { view: false, create: false, update: false, delete: false },
};

const viewOnlyModules = ["dashboard", "order", "user"];

export const usePermissions = (subAdminId?: string) => {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const [permissions, setPermissions] = useState<ModulePermissionsState>(defaultPermissions);
  const [subAdminList, setSubAdminList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Fetch list of sub-admins for selector
  const fetchSubAdmins = useCallback(async () => {
    try {
      const res = await (dispatch(Action.sub_admin_list({}) as any) as any);
      if (isMounted.current && res?.status === 200) {
        setSubAdminList(res?.data?.data || []);
      }
    } catch (err) {
      console.error("Error fetching sub-admins for permissions:", err);
    }
  }, [dispatch]);

  // Fetch permissions for specific subadmin
  const fetchPermissions = useCallback(
    async (id: string) => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await (dispatch(Action.sub_admin_module_rights_list({ id }) as any) as any);
        if (isMounted.current && res?.status === 200) {
          const apiData = res?.data?.data;
          if (Array.isArray(apiData) && apiData.length > 0) {
            const merged = { ...defaultPermissions };
            apiData.forEach((item: any) => {
              const { module_name, view, create, update, delete: del } = item;
              if (viewOnlyModules.includes(module_name)) {
                merged[module_name] = { view: Boolean(view) };
              } else {
                merged[module_name] = {
                  view: Boolean(view),
                  create: Boolean(create),
                  update: Boolean(update),
                  delete: Boolean(del),
                };
              }
            });
            setPermissions(merged);
          } else {
            setPermissions(defaultPermissions);
          }
        }
      } catch (err) {
        console.error("Error loading permissions:", err);
        if (isMounted.current) {
          setPermissions(defaultPermissions);
        }
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    },
    [dispatch]
  );

  useEffect(() => {
    fetchSubAdmins();
  }, [fetchSubAdmins]);

  useEffect(() => {
    if (subAdminId) {
      fetchPermissions(subAdminId);
    }
  }, [subAdminId, fetchPermissions]);

  const savePermissions = async (id: string, customPermissions?: ModulePermissionsState): Promise<boolean> => {
    if (!id) return false;
    try {
      setSaving(true);
      const permsToSave = customPermissions || permissions;

      // Construct clean payload matching API expected schema
      const payloadData: Record<string, any> = {};
      Object.keys(defaultPermissions).forEach((mod) => {
        payloadData[mod] = {
          view: permsToSave[mod]?.view ?? false,
          create: permsToSave[mod]?.create ?? false,
          update: permsToSave[mod]?.update ?? false,
          delete: permsToSave[mod]?.delete ?? false,
        };
      });

      const res = await (dispatch(
        Action.sub_admin_module_rights_update({ data: payloadData, id }) as any
      ) as any);

      if (res?.status === 200) {
        toast({
          title: "Permissions Saved",
          description: "Sub-admin rights updated successfully",
        });
        await fetchPermissions(id);
        return true;
      } else {
        toast({
          title: "Error",
          description: res?.message || "Failed to update permissions",
          variant: "destructive",
        });
        return false;
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An error occurred while saving permissions",
        variant: "destructive",
      });
      return false;
    } finally {
      if (isMounted.current) {
        setSaving(false);
      }
    }
  };

  return {
    permissions,
    setPermissions,
    subAdminList,
    loading,
    saving,
    fetchPermissions,
    savePermissions,
    defaultPermissions,
  };
};
