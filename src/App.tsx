import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./contexts/AuthContext";
import { ModulePermissionsProvider } from "./contexts/ModulePermissionsContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

// Auth Feature Pages
import LoginSelection from "@/features/auth/pages/LoginSelectionPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import VendorRegistrationPage from "@/features/auth/pages/VendorRegistrationPage";
import SubAdminLoginPage from "@/features/auth/pages/SubAdminLoginPage";

// Dashboard & Management Pages
import { AdminLayoutWrapper } from "./layouts/AdminLayoutWrapper";
import { VendorLayoutWrapper } from "./layouts/VendorLayoutWrapper";
import { adminChildRoutes } from "./routes/adminRoutes";
import { vendorChildRoutes } from "./routes/vendorRoutes";
import { ProductDetailPage } from "@/features/products";
import { AgentSupportPage } from "@/features/support";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

// Configured QueryClient for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ModulePermissionsProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />

              <ErrorBoundary>
                <Suspense
                  fallback={
                    <div className="min-h-screen flex items-center justify-center bg-slate-50">
                      <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
                    </div>
                  }
                >
                  <Routes>
                {/* Public Authentication Routes */}
                <Route path="/" element={<LoginSelection />} />
                <Route path="/login/:userType" element={<LoginPage />} />
                <Route
                  path="/register/vendor"
                  element={<VendorRegistrationPage />}
                />
                <Route path="/login/subadmin" element={<SubAdminLoginPage />} />
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Vendor Protected Nested Routes */}
                <Route
                  path="/dashboard/vendor"
                  element={
                    <ProtectedRoute state={null} allowedRoles={["vendor"]}>
                      <VendorLayoutWrapper />
                    </ProtectedRoute>
                  }
                >
                  {vendorChildRoutes}
                </Route>

                {/* Admin Protected Nested Routes */}
                <Route
                  path="/dashboard/admin"
                  element={
                    <ProtectedRoute state={null} allowedRoles={["admin"]}>
                      <AdminLayoutWrapper userRole="admin" />
                    </ProtectedRoute>
                  }
                >
                  {adminChildRoutes}
                </Route>

                {/* SubAdmin Protected Nested Routes */}
                <Route
                  path="/dashboard/subadmin"
                  element={
                    <ProtectedRoute state={null} allowedRoles={["subadmin"]}>
                      <AdminLayoutWrapper userRole="subadmin" />
                    </ProtectedRoute>
                  }
                >
                  {adminChildRoutes}
                </Route>

                {/* Chat Agent & Product Details Routes */}
                <Route
                  path="/chatbox"
                  element={
                    <ProtectedRoute state={null} allowedRoles={["chatagent"]}>
                      <AgentSupportPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/chatbox/:roomId"
                  element={
                    <ProtectedRoute state={null} allowedRoles={["chatagent"]}>
                      <AgentSupportPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/productdetail/:id"
                  element={
                    <ProtectedRoute state={null} allowedRoles={["chatagent"]}>
                      <div className="min-h-screen bg-[#f3f4f8] p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
                        <ProductDetailPage basePath="/chatbox" userRole="chatagent" />
                      </div>
                    </ProtectedRoute>
                  }
                />

                {/* Catch All / 404 Route */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
                </Suspense>
              </ErrorBoundary>
            </TooltipProvider>
          </ModulePermissionsProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
