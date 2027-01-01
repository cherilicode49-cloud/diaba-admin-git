import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { bindActionCreators } from "redux";
import { MainLayout } from "@/components/layout";
import { useAuth } from "@/contexts/AuthContext";
import { RootState } from "@/store/reducers";
import * as Action from "@/store/action/subadmin";
import {
  hasModuleAccess,
  getModulePermissions,
  ModulePermission,
  findFirstAccessibleModule,
} from "@/utils/permissionUtils";

export interface AdminRouteContextValue {
  permissions: ModulePermission | null;
  userRole: "admin" | "subadmin";
  loadingPermissions: boolean;
  basePath: string;
}

const AdminRouteContext = createContext<AdminRouteContextValue>({
  permissions: null,
  userRole: "admin",
  loadingPermissions: false,
  basePath: "/dashboard/admin",
});

export const useAdminRouteContext = () => useContext(AdminRouteContext);

const CANONICAL_MODULE_MAP: Record<string, string> = {
  vendors: "vendor",
  orders: "order",
  customers: "user",
  customer: "user",
  categories: "masters",
  subcategory: "masters",
  producttype: "masters",
  packagingby: "masters",
  "control-panel": "masters",
  chatagents: "chatAgent",
  "pending-products": "product",
  pendingproduct: "product",
  "product-inquiry": "inquiry",
  "product-bulk-import": "product",
  yiwugo: "product",
  "yiwu-go": "product",
  "shipping-prices": "country",
  "delivery-days": "cargo",
  "delivery-schedules": "cargo",
  configurations: "settings",
  "platform-configurations": "settings",
  "app-versions": "settings",
  "app-version": "settings",
  permissions: "subadmin",
};

interface AdminLayoutWrapperProps {
  userRole?: "admin" | "subadmin";
}

export const AdminLayoutWrapper: React.FC<AdminLayoutWrapperProps> = ({
  userRole = "admin",
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { logout } = useAuth();

  const right = useSelector((state: RootState) => state?.layout?.right);
  const user = useSelector((state: RootState) => state?.layout?.user);
  const { sub_admin_module_rights } = bindActionCreators(Action, dispatch);

  const [modulePermissions, setModulePermissions] =
    useState<ModulePermission | null>(null);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const permissionsCacheRef = useRef<Record<string, ModulePermission>>({});

  const basePath =
    userRole === "subadmin" ? "/dashboard/subadmin" : "/dashboard/admin";

  // Extract relative module path after /dashboard/:role/
  const pathParts = location.pathname.split("/").filter(Boolean);
  const relativeParts = pathParts.slice(2); // everything after ["dashboard", "admin"|"subadmin"]
  const activeModule = relativeParts.join("/") || "dashboard";
  const firstSegment = relativeParts[0] || "dashboard";
  const isMastersTags = firstSegment === "masters" && relativeParts[1] === "tags";

  // Fetch module permissions when active module changes
  useEffect(() => {
    const fetchModulePermissions = async () => {
      if (userRole === "admin") {
        setModulePermissions({
          view: true,
          create: true,
          update: true,
          delete: true,
        });
        return;
      }

      if (userRole === "subadmin" && user?.id) {
        const checkTab = isMastersTags
          ? "tags"
          : CANONICAL_MODULE_MAP[firstSegment] || firstSegment;

        if (!hasModuleAccess(right, checkTab)) {
          const firstAccessible = findFirstAccessibleModule(right);
          if (firstAccessible && firstAccessible !== firstSegment) {
            navigate(`/dashboard/subadmin/${firstAccessible}`, {
              replace: true,
            });
          } else if (!firstAccessible) {
            navigate("/unauthorized", { replace: true });
          }
          return;
        }

        const cacheKey = `${user.id}:${checkTab}`;
        if (permissionsCacheRef.current[cacheKey]) {
          setModulePermissions(permissionsCacheRef.current[cacheKey]);
          return;
        }

        setLoadingPermissions(true);
        try {
          const resData = await sub_admin_module_rights({
            id: user.id,
            module_name: checkTab,
          });

          const resolved: ModulePermission =
            resData?.status === 200 && resData?.data?.data
              ? {
                  view: resData.data.data.view,
                  create: resData.data.data.create,
                  update: resData.data.data.update,
                  delete: resData.data.data.delete,
                }
              : getModulePermissions(right, checkTab);

          permissionsCacheRef.current[cacheKey] = resolved;
          setModulePermissions(resolved);
        } catch (error) {
          console.error("Error fetching module permissions:", error);
          setModulePermissions(getModulePermissions(right, checkTab));
        } finally {
          setLoadingPermissions(false);
        }
      }
    };

    fetchModulePermissions();
  }, [firstSegment, isMastersTags, userRole, user?.id, right, navigate]);

  // Redirect bare /dashboard/admin or /dashboard/subadmin to default accessible module
  useEffect(() => {
    if (relativeParts.length === 0) {
      let defaultTab = "dashboard";
      if (userRole === "subadmin" && !hasModuleAccess(right, "dashboard")) {
        const firstAccessible = findFirstAccessibleModule(right);
        if (firstAccessible) {
          defaultTab = firstAccessible;
        } else {
          navigate("/unauthorized", { replace: true });
          return;
        }
      }
      navigate(`${basePath}/${defaultTab}`, { replace: true });
    }
  }, [relativeParts.length, userRole, basePath, navigate, right]);

  const handleSetActiveModule = (newPath: string) => {
    const baseModule = newPath.split("/")[0];
    const checkModule = CANONICAL_MODULE_MAP[baseModule] || baseModule;

    if (userRole === "subadmin" && !hasModuleAccess(right, checkModule)) {
      return;
    }

    navigate(`${basePath}/${newPath}`);
  };

  if (loadingPermissions && userRole === "subadmin") {
    return (
      <div className="flex flex-col min-h-screen bg-gray-50">
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading permissions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminRouteContext.Provider
      value={{
        permissions: modulePermissions,
        userRole,
        loadingPermissions,
        basePath,
      }}
    >
      <MainLayout
        activeModule={activeModule}
        setActiveModule={handleSetActiveModule}
        onLogout={logout}
        userRole={userRole}
      >
        <Outlet />
      </MainLayout>
    </AdminRouteContext.Provider>
  );
};

export default AdminLayoutWrapper;
