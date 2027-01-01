import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, LogOut, Shield, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export interface NavbarProps {
  activeModule: string;
  onLogout: () => void;
  userRole?: "admin" | "subadmin";
}

// Module title mapping for clean breadcrumbs
const MODULE_TITLES: Record<string, { group: string; title: string }> = {
  dashboard: { group: "Dashboard", title: "Overview" },
  reports: { group: "Dashboard", title: "Reports & Analytics" },
  categories: { group: "Control Panel", title: "Categories" },
  masters: { group: "Control Panel", title: "Categories" },
  "masters/category": { group: "Control Panel", title: "Categories" },
  "masters/subcategory": { group: "Control Panel", title: "Sub Categories" },
  subcategory: { group: "Control Panel", title: "Sub Categories" },
  "masters/producttype": { group: "Control Panel", title: "Product Types" },
  producttype: { group: "Control Panel", title: "Product Types" },
  "masters/packagingby": { group: "Control Panel", title: "Product Packaging" },
  packagingby: { group: "Control Panel", title: "Product Packaging" },
  tags: { group: "Control Panel", title: "Product Tags" },
  products: { group: "Products", title: "All Products" },
  product: { group: "Products", title: "All Products" },
  "product/pendingproduct": { group: "Products", title: "Pending Approvals" },
  "pending-products": { group: "Products", title: "Pending Approvals" },
  pendingproduct: { group: "Products", title: "Pending Approvals" },
  "product/inquiry": { group: "Products", title: "Product Inquiries" },
  "product-inquiry": { group: "Products", title: "Product Inquiries" },
  inquiry: { group: "Products", title: "Product Inquiries" },
  "product/bulk-import": { group: "Products", title: "Bulk Import" },
  "product-bulk-import": { group: "Products", title: "Bulk Import" },
  "bulk-import": { group: "Products", title: "Bulk Import" },
  "product/yiwugo": { group: "Products", title: "YiwuGo Products" },
  yiwugo: { group: "Products", title: "YiwuGo Products" },
  "yiwu-go": { group: "Products", title: "YiwuGo Products" },
  orders: { group: "Orders", title: "Orders Overview" },
  order: { group: "Orders", title: "Orders Overview" },
  "order/confirm": { group: "Orders", title: "Confirmed Orders" },
  "order/pending": { group: "Orders", title: "Pending Orders" },
  "order/in-progress": { group: "Orders", title: "In Progress Orders" },
  "order/inprogress": { group: "Orders", title: "In Progress Orders" },
  "order/completed": { group: "Orders", title: "Completed Orders" },
  "order/failed": { group: "Orders", title: "Failed Orders" },
  "order/inquiry": { group: "Orders", title: "Order Inquiries" },
  "order/container_request": { group: "Orders", title: "Container Requests" },
  "order/container-request": { group: "Orders", title: "Container Requests" },
  cargo: { group: "Logistics", title: "Cargo Routes" },
  warehouse: { group: "Logistics", title: "Warehouses" },
  "country/shipping": { group: "Logistics", title: "Shipping Rates" },
  "shipping-prices": { group: "Logistics", title: "Shipping Rates" },
  country: { group: "Logistics", title: "Country Management" },
  "delivery-days": { group: "Logistics", title: "Delivery Days" },
  "delivery-schedules": { group: "Logistics", title: "Delivery Days" },
  vendors: { group: "Partners & Users", title: "Active Vendors" },
  vendor: { group: "Partners & Users", title: "Active Vendors" },
  "vendor-registration": { group: "Partners & Users", title: "Vendor Requests" },
  customers: { group: "Partners & Users", title: "Customers" },
  user: { group: "Partners & Users", title: "Customers" },
  influencer: { group: "Partners & Users", title: "Influencers" },
  banners: { group: "Marketing", title: "Hero Banners" },
  promocode: { group: "Marketing", title: "Promo Codes" },
  "payment-banner": { group: "Marketing", title: "Payment Banners" },
  subadmin: { group: "Administration", title: "Sub-Admins" },
  "subadmin/permissions": { group: "Administration", title: "Permissions" },
  permissions: { group: "Administration", title: "Permissions" },
  chatagents: { group: "Administration", title: "Chat Agents" },
  chatAgent: { group: "Administration", title: "Chat Agents" },
  support: { group: "Live Support", title: "Support Chat" },
  "app-versions": { group: "Administration", title: "App Version & Force Update" },
  "app-version": { group: "Administration", title: "App Version & Force Update" },
  settings: { group: "Administration", title: "System Settings" },
};

export const Navbar: React.FC<NavbarProps> = ({
  activeModule,
  onLogout,
  userRole = "admin",
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Retrieve user profile from AuthContext or sessionStorage
  const { user: profile } = useAuth();

  const userEmail = useMemo(() => {
    if (profile?.email) return profile.email;
    try {
      const loginDetails = sessionStorage.getItem("loginDetails");
      if (loginDetails) {
        const parsed = JSON.parse(loginDetails);
        if (parsed?.email) return parsed.email;
      }
      const data = sessionStorage.getItem("data");
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed?.email) return parsed.email;
      }
    } catch {
      // Fallback
    }
    return userRole === "subadmin"
      ? "subadmin@diaba.com"
      : "diaba.admin@gmail.com";
  }, [profile, userRole]);

  // Click outside listener for user dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isDropdownOpen]);

  const breadcrumb = useMemo(() => {
    if (MODULE_TITLES[activeModule]) return MODULE_TITLES[activeModule];

    const parts = activeModule ? activeModule.split("/") : [];
    if (parts.length > 1) {
      const base = parts[0].toLowerCase();
      const idOrSub = parts.slice(1).join(" / ");
      if (base === "vendor" || base === "vendors") {
        return { group: "Partners & Users", title: `Vendor ${idOrSub}` };
      }
      if (base === "user" || base === "users" || base === "customer" || base === "customers") {
        return { group: "Partners & Users", title: `Customer ${idOrSub}` };
      }
      if (base === "product" || base === "products") {
        return { group: "Products", title: `Product ${idOrSub}` };
      }
      if (base === "order" || base === "orders") {
        const lastPart = parts[parts.length - 1];
        return {
          group: "Orders",
          title: /^\d+$/.test(lastPart) ? `Order #${lastPart}` : `Order ${idOrSub}`,
        };
      }
    }

    return {
      group: "Admin Panel",
      title: activeModule ? activeModule.replace(/[-_/]/g, " ") : "Dashboard",
    };
  }, [activeModule]);

  return (
    <header className="h-20 px-6 bg-white/90 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between sticky top-0 z-40 shadow-2xs">
      {/* Left: Clean Breadcrumb Header */}
      <div className="flex items-center gap-2.5">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {breadcrumb.group}
        </span>
        <span className="text-xs text-slate-300">/</span>
        <span className="text-[15px] font-bold text-slate-900 capitalize tracking-tight">
          {breadcrumb.title}
        </span>
      </div>

      {/* Right: User Profile & Quick Logout */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsDropdownOpen((prev) => !prev)}
          className="flex items-center gap-3 p-1.5 pr-3 rounded-full hover:bg-slate-100/80 transition-all cursor-pointer border border-transparent hover:border-slate-200 outline-none focus:outline-none focus:ring-0"
        >
          {/* Avatar Ring */}
          <div className="w-8.5 h-8.5 rounded-full bg-[#1E2B8F]/10 text-[#1E2B8F] flex items-center justify-center font-bold text-xs ring-2 ring-[#1E2B8F]/20">
            {userEmail.charAt(0).toUpperCase()}
          </div>

          {/* User Info */}
          <div className="flex flex-col text-left">
            <span className="text-[13px] font-semibold text-slate-800 max-w-[170px] truncate leading-tight">
              {userEmail}
            </span>
            <span className="text-[11px] text-slate-400 font-medium capitalize">
              {userRole}
            </span>
          </div>

          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""
              }`}
          />
        </button>

        {/* Dropdown Menu: Clean and Compact (No Change Password) */}
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200/90 shadow-[0_14px_35px_rgba(0,0,0,0.12)] p-2 z-50 animate-fadeIn">
            {/* Header info inside dropdown */}
            <div className="px-3.5 py-2.5 bg-slate-50/90 rounded-xl mb-1.5 border border-slate-100">
              <p className="text-[11px] font-medium text-slate-400">Signed in as</p>
              <p className="text-[13px] font-bold text-slate-900 truncate mt-0.5">
                {userEmail}
              </p>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EBF0FC] text-[#1E2B8F] uppercase tracking-wider">
                {userRole}
              </span>
            </div>

            {/* Logout Action */}
            <button
              type="button"
              onClick={() => {
                setIsDropdownOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer outline-none focus:outline-none focus:ring-0"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              <span>Log Out</span>
            </button>
          </div>
        )}
        </div>

        <button
          type="button"
          onClick={onLogout}
          title="Log Out"
          aria-label="Log Out"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold text-red-600 bg-red-50/80 hover:bg-red-100 border border-red-200/80 transition-colors cursor-pointer shrink-0 outline-none focus:outline-none focus:ring-0"
        >
          <LogOut className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span className="hidden sm:inline">Log Out</span>
        </button>
      </div>
    </header>
  );
};

export const Topbar = Navbar;
export type TopbarProps = NavbarProps;

export default Navbar;
