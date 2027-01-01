import React, { createContext, useContext, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useAuth } from "@/contexts/AuthContext";
import { RootState } from "@/store/reducers";
import {
  VendorHeader,
  VendorProfileModal,
  VendorSupportTicketModal,
  useVendorOrders,
} from "@/features/vendor";

export interface VendorRouteContextValue {
  vendorId?: string | number;
  currentUser: any;
  onTabChange: (tab: string) => void;
}

const VendorRouteContext = createContext<VendorRouteContextValue>({
  vendorId: undefined,
  currentUser: null,
  onTabChange: () => {},
});

export const useVendorRouteContext = () => useContext(VendorRouteContext);

export const VendorLayoutWrapper: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();
  const reduxUser = useSelector((state: RootState) => state?.layout?.user);

  const currentUser = authUser || reduxUser;
  const vendorId = currentUser?.id;

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSupportTicketModal, setShowSupportTicketModal] = useState(false);

  const { pendingOrderCount } = useVendorOrders(vendorId);

  const pathParts = location.pathname.split("/").filter(Boolean);
  const rawTab = pathParts[2] || "dashboard";
  const activeTab = rawTab === "transactions" ? "finance" : rawTab;

  const handleTabChange = (newTab: string) => {
    navigate(`/dashboard/vendor/${newTab}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/login/vendor");
  };

  return (
    <VendorRouteContext.Provider
      value={{ vendorId, currentUser, onTabChange: handleTabChange }}
    >
      <div className="flex flex-col min-h-screen bg-[#f3f4f8]">
        <VendorHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          pendingOrderCount={pendingOrderCount}
          user={currentUser}
          onOpenProfile={() => setShowProfileModal(true)}
          onOpenSupportTicket={() => setShowSupportTicketModal(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          <Outlet />
        </main>

        <VendorProfileModal
          open={showProfileModal}
          onOpenChange={setShowProfileModal}
          vendor={currentUser}
        />

        <VendorSupportTicketModal
          open={showSupportTicketModal}
          onOpenChange={setShowSupportTicketModal}
          vendorId={vendorId}
        />
      </div>
    </VendorRouteContext.Provider>
  );
};

export default VendorLayoutWrapper;
