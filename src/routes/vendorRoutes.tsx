import React, { lazy } from "react";
import { Navigate, Route } from "react-router-dom";
import { useVendorRouteContext } from "@/layouts/VendorLayoutWrapper";

const VendorDashboardOverview = lazy(() =>
  import("@/features/analytics").then((m) => ({ default: m.VendorDashboardOverview }))
);
const VendorAnalyticsPage = lazy(() =>
  import("@/features/analytics").then((m) => ({ default: m.VendorAnalyticsPage }))
);
const ProductsListPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductsListPage }))
);
const ProductFormPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductFormPage }))
);
const ProductDetailPage = lazy(() =>
  import("@/features/products").then((m) => ({ default: m.ProductDetailPage }))
);
const VendorOrdersPage = lazy(() =>
  import("@/features/vendor").then((m) => ({ default: m.VendorOrdersPage }))
);
const VendorFinancePage = lazy(() =>
  import("@/features/vendor").then((m) => ({ default: m.VendorFinancePage }))
);

const VENDOR_PRODUCT_BASE_PATH = "/dashboard/vendor/products";

const VendorOverviewRoute: React.FC = () => {
  const { onTabChange } = useVendorRouteContext();
  return <VendorDashboardOverview onTabChange={onTabChange} />;
};

const VendorProductsListRoute: React.FC = () => {
  const { vendorId } = useVendorRouteContext();
  return (
    <ProductsListPage
      basePath={VENDOR_PRODUCT_BASE_PATH}
      userRole="vendor"
      vendorId={vendorId}
    />
  );
};

const VendorOrdersRoute: React.FC = () => {
  const { vendorId } = useVendorRouteContext();
  return <VendorOrdersPage vendorId={vendorId} />;
};

const VendorFinanceRoute: React.FC = () => {
  const { vendorId } = useVendorRouteContext();
  return <VendorFinancePage vendorId={vendorId} />;
};

export const vendorChildRoutes = (
  <>
    <Route index element={<Navigate to="dashboard" replace />} />
    <Route path="dashboard" element={<VendorOverviewRoute />} />
    <Route path="analytics" element={<VendorAnalyticsPage />} />

    {/* Products */}
    <Route path="products" element={<VendorProductsListRoute />} />
    <Route
      path="products/create"
      element={<ProductFormPage mode="create" basePath={VENDOR_PRODUCT_BASE_PATH} />}
    />
    <Route
      path="products/edit/:id"
      element={<ProductFormPage mode="edit" basePath={VENDOR_PRODUCT_BASE_PATH} />}
    />
    <Route
      path="products/:id"
      element={<ProductDetailPage basePath={VENDOR_PRODUCT_BASE_PATH} userRole="vendor" />}
    />

    {/* Orders & Finance */}
    <Route path="orders" element={<VendorOrdersRoute />} />
    <Route path="finance" element={<VendorFinanceRoute />} />
    <Route path="transactions" element={<VendorFinanceRoute />} />

    <Route path="*" element={<Navigate to="dashboard" replace />} />
  </>
);
