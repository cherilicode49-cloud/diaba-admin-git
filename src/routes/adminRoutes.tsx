import React, { lazy } from "react";
import { Navigate, Route, useNavigate, useParams } from "react-router-dom";
import { useAdminRouteContext } from "@/layouts/AdminLayoutWrapper";
import { VendorRegisterForm } from "@/features/auth/components/VendorRegisterForm";

// Analytics (Lazy)
const AdminDashboardOverview = lazy(() =>
  import("@/features/analytics").then((m) => ({ default: m.AdminDashboardOverview }))
);
const AdminReportsAnalytics = lazy(() =>
  import("@/features/analytics").then((m) => ({ default: m.AdminReportsAnalytics }))
);

// Orders (Lazy)
const OrdersManagementPage = lazy(() =>
  import("@/features/orders").then((m) => ({ default: m.OrdersManagementPage }))
);
const OrderDetailsPage = lazy(() =>
  import("@/features/orders").then((m) => ({ default: m.OrderDetailsPage }))
);
const DelayNotesManagementPage = lazy(() =>
  import("@/features/orders").then((m) => ({ default: m.DelayNotesManagementPage }))
);

// Products (Lazy)
const ProductsListPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductsListPage }))
);
const ProductFormPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductFormPage }))
);
const ProductDetailPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductDetailPage }))
);
const PendingApprovalsPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.PendingApprovalsPage }))
);
const ProductInquiriesPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductInquiriesPage }))
);
const BulkImportProductsPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.BulkImportProductsPage }))
);
const YiwuGoProductsPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.YiwuGoProductsPage }))
);

// Administration
import {
  SubAdminManagement,
  ChatAgentManagement,
  PermissionsManager,
  PlatformConfigurations,
  SystemSettings,
  AppVersionManagement,
} from "@/features/administration";

// Partners & Users
import {
  VendorsManagement,
  VendorDetailPage,
  CustomerManagement,
  CustomerDetailPage,
  InfluencerManagement,
} from "@/features/partners-users";

// Support
import { AdminSupportPage } from "@/features/support";

// Control Panel
import { ControlPanelPage } from "@/features/control-panel";

// Logistics
import {
  CargoManagement,
  WarehouseManagement,
  CountryManagement,
  ShippingPricesTable,
  CountryDeliveryDaysManagement,
  CountryPortManagement,
} from "@/features/logistics";

// Marketing
import {
  BannersManagement,
  PromocodeManagement,
  PaymentCargoBannerManagement,
} from "@/features/marketing";

// Route-aware wrappers that inject permissions & basePath from AdminRouteContext
const WithPermissions: React.FC<{
  component: React.ComponentType<any>;
  extraProps?: Record<string, any>;
}> = ({ component: Component, extraProps }) => {
  const { permissions, userRole, loadingPermissions } = useAdminRouteContext();
  return (
    <Component
      permissions={permissions}
      userRole={userRole}
      loadingPermissions={loadingPermissions}
      {...extraProps}
    />
  );
};

const ProductRoute: React.FC<{
  view: "list" | "create" | "edit" | "detail" | "pending" | "yiwugo" | "bulk-import";
}> = ({ view }) => {
  const { basePath, userRole } = useAdminRouteContext();
  const productBasePath = `${basePath}/product`;

  if (view === "create") return <ProductFormPage mode="create" basePath={productBasePath} />;
  if (view === "edit") return <ProductFormPage mode="edit" basePath={productBasePath} />;
  if (view === "detail") return <ProductDetailPage basePath={productBasePath} />;
  if (view === "pending") return <PendingApprovalsPage basePath={productBasePath} />;
  if (view === "yiwugo") return <YiwuGoProductsPage basePath={productBasePath} />;
  if (view === "bulk-import") return <BulkImportProductsPage basePath={productBasePath} />;
  return <ProductsListPage basePath={productBasePath} userRole={userRole} />;
};

const ControlPanelRoute: React.FC<{ fallbackTab?: string }> = ({
  fallbackTab = "category",
}) => {
  const { tab } = useParams<{ tab?: string }>();
  const { permissions, userRole, loadingPermissions } = useAdminRouteContext();
  return (
    <ControlPanelPage
      initialTab={tab || fallbackTab}
      permissions={permissions}
      userRole={userRole}
      loadingPermissions={loadingPermissions}
    />
  );
};

/**
 * Shared declarative route tree for both /dashboard/admin/* and /dashboard/subadmin/*.
 * Mirrors the React Router v6 <Outlet /> pattern without switch-case routing.
 */
const AdminAddVendorRoute: React.FC = () => {
  const navigate = useNavigate();
  const { userRole } = useAdminRouteContext();
  const listPath = `/dashboard/${userRole === "subadmin" ? "subadmin" : "admin"}/vendor`;

  return (
    <VendorRegisterForm
      hideHeader
      onBack={() => navigate(listPath)}
      onSuccess={() => navigate(listPath, { replace: true })}
    />
  );
};

export const adminChildRoutes = (
  <>
    <Route index element={<Navigate to="dashboard" replace />} />

    {/* Dashboard & Analytics */}
    <Route path="dashboard" element={<WithPermissions component={AdminDashboardOverview} />} />
    <Route path="analytics" element={<WithPermissions component={AdminReportsAnalytics} />} />
    <Route path="reports" element={<WithPermissions component={AdminReportsAnalytics} />} />

    {/* Products & Sub-modules */}
    <Route path="product" element={<ProductRoute view="list" />} />
    <Route path="product/create" element={<ProductRoute view="create" />} />
    <Route path="product/edit/:id" element={<ProductRoute view="edit" />} />
    <Route path="product/pendingproduct" element={<ProductRoute view="pending" />} />
    <Route path="product/pending-products" element={<ProductRoute view="pending" />} />
    <Route path="product/inquiry" element={<ProductInquiriesPage />} />
    <Route path="product/product-inquiry" element={<ProductInquiriesPage />} />
    <Route path="product/bulk-import" element={<ProductRoute view="bulk-import" />} />
    <Route path="product/product-bulk-import" element={<ProductRoute view="bulk-import" />} />
    <Route path="product/yiwugo" element={<ProductRoute view="yiwugo" />} />
    <Route path="product/yiwu-go" element={<ProductRoute view="yiwugo" />} />
    <Route path="product/:id" element={<ProductRoute view="detail" />} />

    {/* Product Aliases */}
    <Route path="products" element={<ProductRoute view="list" />} />
    <Route path="products/create" element={<ProductRoute view="create" />} />
    <Route path="products/edit/:id" element={<ProductRoute view="edit" />} />
    <Route path="products/:id" element={<ProductRoute view="detail" />} />
    <Route path="pendingproduct" element={<ProductRoute view="pending" />} />
    <Route path="pending-products" element={<ProductRoute view="pending" />} />
    <Route path="yiwugo" element={<ProductRoute view="yiwugo" />} />
    <Route path="yiwu-go" element={<ProductRoute view="yiwugo" />} />
    <Route path="inquiry" element={<ProductInquiriesPage />} />
    <Route path="product-inquiry" element={<ProductInquiriesPage />} />
    <Route path="bulk-import" element={<ProductRoute view="bulk-import" />} />
    <Route path="product-bulk-import" element={<ProductRoute view="bulk-import" />} />

    {/* Orders & Fulfillment */}
    <Route path="order" element={<WithPermissions component={OrdersManagementPage} />} />
    <Route path="order/confirm" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "confirm" }} />} />
    <Route path="order/pending" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "pending" }} />} />
    <Route path="order/in-progress" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "in-progress" }} />} />
    <Route path="order/inprogress" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "inprogress" }} />} />
    <Route path="order/completed" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "completed" }} />} />
    <Route path="order/failed" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "failed" }} />} />
    <Route path="order/inquiry" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "inquiry" }} />} />
    <Route path="order/container_request" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "container_request" }} />} />
    <Route path="order/container-request" element={<WithPermissions component={OrdersManagementPage} extraProps={{ initialStatus: "container-request" }} />} />
    <Route path="order/:subtab/:id" element={<WithPermissions component={OrderDetailsPage} />} />
    <Route path="order/:id" element={<WithPermissions component={OrderDetailsPage} />} />

    <Route path="orders" element={<WithPermissions component={OrdersManagementPage} />} />
    <Route path="orders/:subtab/:id" element={<WithPermissions component={OrderDetailsPage} />} />
    <Route path="orders/:id" element={<WithPermissions component={OrderDetailsPage} />} />

    <Route path="delay-notes" element={<WithPermissions component={DelayNotesManagementPage} />} />
    <Route path="delaynotes" element={<WithPermissions component={DelayNotesManagementPage} />} />
    <Route path="delay-note" element={<WithPermissions component={DelayNotesManagementPage} />} />

    {/* Partners & Users */}
    <Route path="vendor" element={<WithPermissions component={VendorsManagement} />} />
    <Route path="vendor/create" element={<WithPermissions component={AdminAddVendorRoute} />} />
    <Route path="vendor/:id" element={<WithPermissions component={VendorDetailPage} />} />
    <Route path="vendors" element={<WithPermissions component={VendorsManagement} />} />
    <Route path="vendors/:id" element={<WithPermissions component={VendorDetailPage} />} />

    <Route path="user" element={<WithPermissions component={CustomerManagement} />} />
    <Route path="user/:id" element={<WithPermissions component={CustomerDetailPage} />} />
    <Route path="customer" element={<WithPermissions component={CustomerManagement} />} />
    <Route path="customer/:id" element={<WithPermissions component={CustomerDetailPage} />} />
    <Route path="customers" element={<WithPermissions component={CustomerManagement} />} />
    <Route path="customers/:id" element={<WithPermissions component={CustomerDetailPage} />} />

    <Route path="influencer" element={<WithPermissions component={InfluencerManagement} />} />

    {/* Control Panel / Masters */}
    <Route path="masters" element={<ControlPanelRoute fallbackTab="category" />} />
    <Route path="masters/:tab" element={<ControlPanelRoute />} />
    <Route path="control-panel" element={<ControlPanelRoute fallbackTab="category" />} />
    <Route path="control-panel/:tab" element={<ControlPanelRoute />} />
    <Route path="categories" element={<ControlPanelRoute fallbackTab="category" />} />
    <Route path="subcategory" element={<ControlPanelRoute fallbackTab="subcategory" />} />
    <Route path="producttype" element={<ControlPanelRoute fallbackTab="producttype" />} />
    <Route path="packagingby" element={<ControlPanelRoute fallbackTab="packagingby" />} />
    <Route path="tags" element={<ControlPanelRoute fallbackTab="tags" />} />

    {/* Logistics */}
    <Route path="cargo" element={<WithPermissions component={CargoManagement} />} />
    <Route path="warehouse" element={<WithPermissions component={WarehouseManagement} />} />
    <Route path="country" element={<WithPermissions component={CountryManagement} />} />
    <Route path="country/:id" element={<WithPermissions component={ShippingPricesTable} />} />
    <Route path="country-ports" element={<WithPermissions component={CountryPortManagement} />} />
    <Route path="shipping-prices" element={<WithPermissions component={ShippingPricesTable} />} />
    <Route path="delivery-days" element={<WithPermissions component={CountryDeliveryDaysManagement} />} />
    <Route path="delivery-schedules" element={<WithPermissions component={CountryDeliveryDaysManagement} />} />

    {/* Marketing */}
    <Route path="banners" element={<WithPermissions component={BannersManagement} />} />
    <Route path="promocode" element={<WithPermissions component={PromocodeManagement} />} />
    <Route path="payment-banner" element={<WithPermissions component={PaymentCargoBannerManagement} />} />

    {/* Support */}
    <Route path="support" element={<AdminSupportPage />} />
    <Route path="support/:roomId" element={<AdminSupportPage />} />

    {/* Administration & Settings */}
    <Route path="subadmin" element={<WithPermissions component={SubAdminManagement} />} />
    <Route path="subadmin/permissions" element={<PermissionsManager />} />
    <Route path="subadmin/permissions/:id" element={<PermissionsManager />} />
    <Route path="subadmin/:id" element={<PermissionsManager />} />
    <Route path="permissions" element={<PermissionsManager />} />
    <Route path="chatAgent" element={<WithPermissions component={ChatAgentManagement} />} />
    <Route path="chatagents" element={<WithPermissions component={ChatAgentManagement} />} />
    <Route path="configurations" element={<WithPermissions component={PlatformConfigurations} />} />
    <Route path="platform-configurations" element={<WithPermissions component={PlatformConfigurations} />} />
    <Route path="app-versions" element={<WithPermissions component={AppVersionManagement} />} />
    <Route path="app-version" element={<WithPermissions component={AppVersionManagement} />} />
    <Route path="settings" element={<WithPermissions component={SystemSettings} />} />

    {/* Fallback */}
    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </>
);
