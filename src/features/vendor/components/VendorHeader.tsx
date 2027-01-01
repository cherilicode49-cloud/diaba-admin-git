// src/features/vendor/components/VendorHeader.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, User, Ticket, LogOut, ChevronDown, Bell, KeyRound } from "lucide-react";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { ChangePasswordModal } from "@/components/common/ChangePasswordModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface VendorHeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  pendingOrderCount?: number;
  user?: any;
  onOpenProfile: () => void;
  onOpenSupportTicket: () => void;
  onLogout: () => void;
}

export const VendorHeader: React.FC<VendorHeaderProps> = ({
  activeTab,
  onTabChange,
  pendingOrderCount = 0,
  user,
  onOpenProfile,
  onOpenSupportTicket,
  onLogout,
}) => {
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const { toast } = useToast();

  const handleVendorPasswordChange = async ({
    currentPassword,
    newPassword,
    confirmPassword,
  }: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    try {
      setChangingPassword(true);
      const res = await apiClient.post(ENDPOINTS.AUTH.VENDOR_PASSWORD_UPDATE, {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      toast({
        title: "Success",
        description: res.data?.message || "Password updated successfully.",
      });
      return true;
    } catch (err: any) {
      toast({
        title: "Error",
        description:
          err?.response?.data?.message || "Failed to update password.",
        variant: "destructive",
      });
      return false;
    } finally {
      setChangingPassword(false);
    }
  };
  const [searchTerm, setSearchTerm] = useState("");

  const displayName =
    user?.name ||
    user?.company_name ||
    user?.vendor_name ||
    (user?.first_name ? `${user.first_name} ${user.last_name || ""}`.trim() : "") ||
    "Vendor Partner";
  const displayEmail = user?.email || user?.phone || "vendor@diaba.com";
  const avatarUrl = user?.profile_image || user?.avatar || user?.image || user?.logo;
  const initials =
    displayName
      .split(" ")
      .map((n: string) => n[0])
      .filter(Boolean)
      .join("")
      .slice(0, 2)
      .toUpperCase() || "VP";

  const menuItems = [
    { id: "dashboard", label: "Overview", badge: null },
    { id: "analytics", label: "Analytics", badge: null },
    { id: "products", label: "Products", badge: null },
    {
      id: "orders",
      label: "Orders",
      badge: pendingOrderCount > 0 ? pendingOrderCount : null,
    },
    { id: "finance", label: "Finance", badge: null },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
        {/* 1. Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/lovable-uploads/a67095dd-68cd-4db7-b0d5-a6aa72976077.png"
            alt="DIABA Logo"
            className="h-8 md:h-9 w-auto object-contain cursor-pointer transition-transform hover:scale-102"
            onClick={() => onTabChange("dashboard")}
          />
        </div>

        {/* 2. Center: Segmented Navigation Pill Capsule */}
        <nav className="hidden md:flex items-center bg-[#ebeef5] p-1.5 rounded-full border border-slate-200/60 shadow-inner gap-1">
          {menuItems.map((item) => {
            const isActive =
              activeTab === item.id ||
              (item.id === "finance" && activeTab === "transactions");

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`relative px-6 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-2 select-none ${
                  isActive
                    ? "bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
                    : "text-slate-500 hover:text-slate-900 hover:bg-white/40"
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== null && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-white leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* 3. Right: Search & Profile Capsule */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Search Button / Input */}
          <div className="relative">
            {showSearch ? (
              <div className="flex items-center bg-slate-100 rounded-full px-3.5 py-1.5 border border-slate-200/80 w-48 sm:w-64 transition-all shadow-inner">
                <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                  className="bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none w-full"
                />
                <button
                  onClick={() => setShowSearch(false)}
                  className="text-slate-400 hover:text-slate-600 ml-1 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowSearch(true)}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Profile Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2.5 p-1 sm:pr-3.5 rounded-full border border-slate-200/80 bg-white hover:bg-slate-50 transition-all shadow-2xs group focus:outline-none">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-none group-hover:text-orange-600 transition-colors max-w-[120px] truncate">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-slate-400 leading-tight mt-0.5">
                    Merchant Partner
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-colors ml-0.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-64 p-2 bg-white rounded-2xl shadow-xl border border-slate-200/80 mt-2 z-50 animate-in fade-in-50 zoom-in-95"
            >
              {/* Profile Card Header */}
              <div className="px-3 py-2.5 bg-slate-50/80 rounded-xl mb-1.5 border border-slate-100">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {displayEmail}
                </p>
              </div>

              <DropdownMenuItem
                onClick={onOpenProfile}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <User className="w-4 h-4 text-slate-400" />
                <span>Store Profile</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => setChangePasswordOpen(true)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <KeyRound className="w-4 h-4 text-slate-400" />
                <span>Change Password</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={onOpenSupportTicket}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <Ticket className="w-4 h-4 text-slate-400" />
                <span>Submit Support Ticket</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="my-1.5 bg-slate-100" />

              <DropdownMenuItem
                onClick={onLogout}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={onLogout}
            title="Log Out"
            aria-label="Log Out"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-red-600 bg-red-50/80 hover:bg-red-100 border border-red-200/80 transition-colors cursor-pointer shrink-0 focus:outline-none"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>

      <ChangePasswordModal
        open={changePasswordOpen}
        onOpenChange={setChangePasswordOpen}
        onSubmit={handleVendorPasswordChange}
        loading={changingPassword}
      />
    </header>
  );
};

export default VendorHeader;
