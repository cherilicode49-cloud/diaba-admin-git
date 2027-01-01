import React, { useState, useRef, useEffect, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const CALM: [number, number, number, number] = [0.22, 1, 0.36, 1];
import {
  LayoutGrid,
  Layers,
  Shapes,
  Tag,
  Boxes,
  Package,
  FileClock,
  MessageCircleQuestion,
  FileSpreadsheet,
  Globe,
  ShoppingBag,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Ship,
  Truck,
  Route,
  Warehouse,
  Anchor,
  Calculator,
  Users2,
  Store,
  Users,
  Sparkles,
  Megaphone,
  Image,
  TicketPercent,
  CreditCard,
  ShieldCheck,
  UserCog,
  Headphones,
  KeyRound,
  LifeBuoy,
  MessageSquareText,
  Sliders,
  SlidersHorizontal,
  FolderTree,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  Smartphone,
  LucideIcon,
  FileText,
} from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/reducers";
import { hasModuleAccess } from "@/utils/permissionUtils";

export interface NavSubItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  path?: string;
  aliases?: string[];
  permissionModule?: string;
}

export interface NavGroupItem {
  id: string;
  label: string;
  icon: LucideIcon;
  path?: string;
  aliases?: string[];
  permissionModule?: string;
  subItems?: NavSubItem[];
}

export interface SidebarProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;
  userRole?: "admin" | "subadmin";
}

// Complete navigation structure with Orders and Logistics separated
const NAV_GROUPS: NavGroupItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutGrid,
    path: "dashboard",
    aliases: ["dashboard"],
    permissionModule: "dashboard",
  },
  {
    id: "control-panel",
    label: "Control Panel",
    icon: SlidersHorizontal,
    subItems: [
      {
        id: "cp-category",
        label: "Categories",
        icon: FolderTree,
        path: "masters/category",
        aliases: ["masters/category", "masters", "categories"],
        permissionModule: "masters",
      },
      {
        id: "cp-subcategory",
        label: "Sub Categories",
        icon: Layers,
        path: "masters/subcategory",
        aliases: ["masters/subcategory", "subcategory"],
        permissionModule: "masters",
      },
      {
        id: "cp-producttype",
        label: "Product Types",
        icon: Package,
        path: "masters/producttype",
        aliases: ["masters/producttype", "producttype"],
        permissionModule: "masters",
      },
      {
        id: "cp-packagingby",
        label: "Product Packaging",
        icon: Box,
        path: "masters/packagingby",
        aliases: ["masters/packagingby", "packagingby"],
        permissionModule: "masters",
      },
      {
        id: "cp-tags",
        label: "Product Tags",
        icon: Tag,
        path: "tags",
        aliases: ["tags"],
        permissionModule: "tags",
      },
    ],
  },
  {
    id: "products-group",
    label: "Products",
    icon: Boxes,
    subItems: [
      {
        id: "products",
        label: "All Products",
        icon: Package,
        path: "product",
        aliases: ["product", "products"],
        permissionModule: "product",
      },
      {
        id: "pending-products",
        label: "Pending Approvals",
        icon: FileClock,
        path: "product/pendingproduct",
        aliases: ["product/pendingproduct", "pendingproduct", "pending-products"],
        permissionModule: "product",
      },
      {
        id: "product-inquiry",
        label: "Inquiries",
        icon: MessageCircleQuestion,
        path: "product/inquiry",
        aliases: ["product/inquiry", "inquiry", "product-inquiry"],
        permissionModule: "inquiry",
      },
      {
        id: "product-bulk-import",
        label: "Bulk Import",
        icon: FileSpreadsheet,
        path: "product/bulk-import",
        aliases: ["product/bulk-import", "bulk-import", "product-bulk-import"],
        permissionModule: "product",
      },
      {
        id: "yiwugo",
        label: "YiwuGo Products",
        icon: Globe,
        path: "product/yiwugo",
        aliases: ["product/yiwugo", "yiwugo", "yiwu-go"],
        permissionModule: "product",
      },
    ],
  },
  // Dedicated Orders Group with all order status tabs as submenus
  {
    id: "orders-group",
    label: "Orders",
    icon: ShoppingBag,
    subItems: [
      {
        id: "orders-confirm",
        label: "Confirmed Orders",
        icon: Clock,
        path: "order/confirm",
        aliases: ["order/confirm", "order"],
        permissionModule: "order",
      },
      {
        id: "orders-pending",
        label: "Pending Orders",
        icon: DollarSign,
        path: "order/pending",
        aliases: ["order/pending"],
        permissionModule: "order",
      },
      {
        id: "orders-inprogress",
        label: "In Progress",
        icon: Package,
        path: "order/in-progress",
        aliases: ["order/in-progress", "order/inprogress"],
        permissionModule: "order",
      },
      {
        id: "orders-completed",
        label: "Completed Orders",
        icon: CheckCircle,
        path: "order/completed",
        aliases: ["order/completed"],
        permissionModule: "order",
      },
      {
        id: "orders-failed",
        label: "Failed Orders",
        icon: XCircle,
        path: "order/failed",
        aliases: ["order/failed"],
        permissionModule: "order",
      },
      {
        id: "orders-inquiry",
        label: "Order Inquiries",
        icon: AlertTriangle,
        path: "order/inquiry",
        aliases: ["order/inquiry"],
        permissionModule: "order",
      },
      {
        id: "orders-container",
        label: "Container Requests",
        icon: Ship,
        path: "order/container_request",
        aliases: ["order/container_request", "order/container-request"],
        permissionModule: "order",
      },
      // {
      //   id: "orders-delay-notes",
      //   label: "Delay Notes",
      //   icon: FileText,
      //   path: "delay-notes",
      //   aliases: ["delay-notes", "delaynotes", "delay-note"],
      //   permissionModule: "order",
      // },
    ],
  },
  // Dedicated Logistics Group
  {
    id: "logistics-group",
    label: "Logistics",
    icon: Truck,
    subItems: [
      {
        id: "cargo",
        label: "Cargo Routes",
        icon: Route,
        path: "cargo",
        aliases: ["cargo"],
        permissionModule: "cargo",
      },
      {
        id: "warehouse",
        label: "Warehouses",
        icon: Warehouse,
        path: "warehouse",
        aliases: ["warehouse"],
        permissionModule: "warehouse",
      },
      {
        id: "countries",
        label: "Countries",
        icon: Globe,
        path: "country",
        aliases: ["country"],
        permissionModule: "country",
      },
      {
        id: "country-ports",
        label: "Country Ports",
        icon: Anchor,
        path: "country-ports",
        aliases: ["country-ports"],
        permissionModule: "country",
      },
      {
        id: "shipping-prices",
        label: "Shipping Rates",
        icon: Calculator,
        path: "country/shipping",
        aliases: ["country/shipping", "shipping-prices"],
        permissionModule: "country",
      },

      {
        id: "delivery-days",
        label: "Delivery Days",
        icon: CalendarClock,
        path: "delivery-days",
        aliases: ["delivery-days", "delivery-schedules"],
        permissionModule: "cargo",
      },
    ],
  },
  {
    id: "partners-group",
    label: "Partners & Users",
    icon: Users2,
    subItems: [
      {
        id: "vendors",
        label: "Vendors",
        icon: Store,
        path: "vendor",
        aliases: ["vendor", "vendors"],
        permissionModule: "vendor",
      },
      {
        id: "customers",
        label: "Customers",
        icon: Users,
        path: "user",
        aliases: ["user", "customers", "customer", "users"],
        permissionModule: "user",
      },
      {
        id: "influencer",
        label: "Influencers",
        icon: Sparkles,
        path: "influencer",
        aliases: ["influencer"],
        permissionModule: "influencer",
      },
    ],
  },
  {
    id: "marketing-group",
    label: "Marketing",
    icon: Megaphone,
    subItems: [
      {
        id: "banners",
        label: "Hero Banners",
        icon: Image,
        path: "banners",
        aliases: ["banners"],
        permissionModule: "banners",
      },
      {
        id: "promocode",
        label: "Promo Codes",
        icon: TicketPercent,
        path: "promocode",
        aliases: ["promocode"],
        permissionModule: "promocode",
      },
      {
        id: "payment-banner",
        label: "Payment Banners",
        icon: CreditCard,
        path: "payment-banner",
        aliases: ["payment-banner"],
        permissionModule: "payment-banner",
      },
    ],
  },
  // Dedicated Support Chat Nav Item (Standalone)
  {
    id: "support",
    label: "Support Chat",
    icon: MessageSquareText,
    path: "support",
    aliases: ["support", "chat"],
    permissionModule: "support",
  },
  {
    id: "admin-group",
    label: "Administration",
    icon: ShieldCheck,
    subItems: [
      {
        id: "subadmin",
        label: "Sub-Admins",
        icon: UserCog,
        path: "subadmin",
        aliases: ["subadmin"],
        permissionModule: "subadmin",
      },
      {
        id: "chatagents",
        label: "Chat Agents",
        icon: Headphones,
        path: "chatAgent",
        aliases: ["chatAgent", "chatagents"],
        permissionModule: "chatAgent",
      },
      {
        id: "permissions",
        label: "Permissions",
        icon: KeyRound,
        path: "subadmin/permissions",
        aliases: ["subadmin/permissions", "permissions"],
        permissionModule: "subadmin",
      },
      {
        id: "configurations",
        label: "Platform Configurations",
        icon: SlidersHorizontal,
        path: "configurations",
        aliases: ["configurations", "platform-configurations"],
        permissionModule: "settings",
      },
      {
        id: "app-versions",
        label: "App Version & Force Update",
        icon: Smartphone,
        path: "app-versions",
        aliases: ["app-versions", "app-version"],
        permissionModule: "settings",
      },
      {
        id: "settings",
        label: "System Settings",
        icon: Sliders,
        path: "settings",
        aliases: ["settings"],
        permissionModule: "settings",
      },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  setActiveModule,
  collapsed,
  setCollapsed,
  userRole = "admin",
}) => {
  // All submenus initially closed as requested
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});
  // Track hovered item when collapsed for floating flyout submenu
  const [hoveredFlyout, setHoveredFlyout] = useState<NavGroupItem | null>(null);
  const flyoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Redux rights for subadmin
  const right = useSelector((state: RootState) => state?.layout?.right);

  // Match item against activeModule
  const isItemActive = (item: { id: string; path?: string; aliases?: string[] }) => {
    if (!activeModule) return false;

    // 1. Direct exact match
    if (activeModule === item.id) return true;
    if (item.path && activeModule === item.path) return true;
    if (item.aliases && item.aliases.includes(activeModule)) return true;

    // 2. Extract base module for detail pages and subpaths (e.g. "vendor/2397", "user/3274", "order/1157", "order/confirm/1157")
    const parts = activeModule.toLowerCase().split("/");
    const baseModule = parts[0];

    // Order detail or order subpath check (e.g. /dashboard/admin/order/:id or /order/:subtab/:id)
    if (baseModule === "order" || baseModule === "orders") {
      // 1. Direct path or subpath match (e.g. activeModule is "order/in-progress" or "order/in-progress/1157")
      if (item.path && (activeModule === item.path || activeModule.startsWith(`${item.path}/`))) {
        return true;
      }
      // 2. Exact alias match or specific subpath alias match (excluding broad "order"/"orders")
      if (
        item.aliases &&
        item.aliases.some(
          (al) =>
            activeModule === al ||
            (al !== "order" && al !== "orders" && activeModule.startsWith(`${al}/`))
        )
      ) {
        return true;
      }
      // 3. Fallback when activeModule is just "order" or "order/:id" without any known subtab
      const knownOrderSubpaths = [
        "confirm",
        "pending",
        "in-progress",
        "inprogress",
        "completed",
        "failed",
        "inquiry",
        "container_request",
        "container-request",
      ];
      if (
        activeModule === "order" ||
        activeModule === "orders" ||
        (parts.length === 2 && (/^\d+$/.test(parts[1]) || !knownOrderSubpaths.includes(parts[1])))
      ) {
        if (item.id === "orders-confirm" || item.path === "order/confirm") {
          return true;
        }
      }
      return false;
    }

    // Vendor detail page check (e.g. /dashboard/admin/vendor/:id)
    if (item.id === "vendors" || item.path === "vendor" || item.aliases?.includes("vendor")) {
      if (baseModule === "vendor" || baseModule === "vendors") {
        return true;
      }
    }

    // Customer detail page check (e.g. /dashboard/admin/user/:id or /customer/:id)
    if (item.id === "customers" || item.path === "user" || item.aliases?.includes("user")) {
      if (
        baseModule === "user" ||
        baseModule === "users" ||
        baseModule === "customer" ||
        baseModule === "customers"
      ) {
        return true;
      }
    }

    // General prefix match for detail pages with ID (e.g. product/:id, order/confirm/:id)
    if (parts.length > 1) {
      if (item.path && activeModule.startsWith(`${item.path}/`)) {
        const knownSubRoutes = [
          "product/pendingproduct",
          "product/inquiry",
          "product/bulk-import",
          "product/yiwugo",
          "masters/category",
          "masters/subcategory",
          "masters/producttype",
          "masters/packagingby",
          "order/confirm",
          "order/pending",
          "order/in-progress",
          "order/completed",
          "order/failed",
          "order/inquiry",
          "order/container_request",
          "delay-notes",
          "country/shipping",
          "delivery-days",
          "app-versions",
          "subadmin/permissions",
        ];
        const isAnotherSubRoute = knownSubRoutes.some(
          (sr) => sr !== item.path && (activeModule === sr || activeModule.startsWith(`${sr}/`))
        );
        if (!isAnotherSubRoute) {
          return true;
        }
      }
    }

    return false;
  };

  // Determine if a group contains the currently active module
  const isGroupActive = (group: NavGroupItem) => {
    if (group.id === "orders-group") {
      const parts = activeModule ? activeModule.toLowerCase().split("/") : [];
      if (parts[0] === "order" || parts[0] === "orders" || activeModule === "delay-notes") {
        return true;
      }
    }
    if (group.id === "products-group") {
      const parts = activeModule ? activeModule.toLowerCase().split("/") : [];
      if (parts[0] === "product" || parts[0] === "products") {
        return true;
      }
    }
    if (isItemActive(group)) return true;
    if (group.subItems) {
      return group.subItems.some((sub) => isItemActive(sub));
    }
    return false;
  };

  // Filter groups and subitems for subadmin permissions
  const visibleGroups = useMemo(() => {
    if (userRole === "admin") return NAV_GROUPS;
    if (!right || !Array.isArray(right)) return [];

    return NAV_GROUPS.map((group) => {
      if (group.subItems && group.subItems.length > 0) {
        const filteredSubs = group.subItems.filter((sub) => {
          const mod = sub.permissionModule || sub.id;
          return hasModuleAccess(right, mod);
        });
        if (filteredSubs.length === 0) return null;
        return { ...group, subItems: filteredSubs };
      }
      const mod = group.permissionModule || group.id;
      return hasModuleAccess(right, mod) ? group : null;
    }).filter(Boolean) as NavGroupItem[];
  }, [userRole, right]);

  // Automatically expand group containing activeModule when activeModule changes (accordion behavior)
  useEffect(() => {
    visibleGroups.forEach((group) => {
      if (group.id === "orders-group") {
        const parts = activeModule ? activeModule.toLowerCase().split("/") : [];
        if (parts[0] === "order" || parts[0] === "orders" || activeModule === "delay-notes") {
          setOpenSubmenus({ [group.id]: true });
          return;
        }
      }
      if (group.id === "products-group") {
        const parts = activeModule ? activeModule.toLowerCase().split("/") : [];
        if (parts[0] === "product" || parts[0] === "products") {
          setOpenSubmenus({ [group.id]: true });
          return;
        }
      }
      if (group.subItems && group.subItems.some((s) => isItemActive(s))) {
        setOpenSubmenus({ [group.id]: true });
      }
    });
  }, [activeModule, visibleGroups]);

  // Toggle submenu with Accordion behavior: opening one auto-closes others
  const toggleSubmenu = (groupId: string) => {
    setOpenSubmenus((prev) => {
      const isCurrentlyOpen = Boolean(prev[groupId]);
      if (isCurrentlyOpen) {
        return {}; // Close this submenu
      } else {
        return { [groupId]: true }; // Open this submenu, auto-closing any other open submenu
      }
    });
  };

  const handleMouseEnterGroup = (group: NavGroupItem) => {
    if (!collapsed) return;
    if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
    if (group.subItems && group.subItems.length > 0) {
      setHoveredFlyout(group);
    }
  };

  const handleMouseLeaveGroup = () => {
    if (!collapsed) return;
    flyoutTimeoutRef.current = setTimeout(() => {
      setHoveredFlyout(null);
    }, 150);
  };

  const handleNavigation = (item: { id: string; path?: string }) => {
    const target = item.path || item.id;
    setActiveModule(target);
  };

  const reduce = useReducedMotion();

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 76 : 270 }}
      transition={{ duration: reduce ? 0 : 0.4, ease: EXPO }}
      className="h-screen flex flex-col bg-white border-r border-slate-200/90 z-30 select-none shadow-[2px_0_12px_rgba(0,0,0,0.02)] flex-shrink-0"
    >
      {/* 1. TOP ZONE: Logo */}
      <div className="h-20 px-5 border-b border-slate-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {!collapsed ? (
            <motion.img
              key="logo-full"
              src="/lovable-uploads/a67095dd-68cd-4db7-b0d5-a6aa72976077.png"
              alt="DIABA Logo"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: reduce ? 0 : 0.2, ease: CALM }}
              className="h-9 max-w-[175px] object-contain"
            />
          ) : (
            <motion.img
              key="logo-icon"
              src="/images/logo-icon.png"
              alt="DIABA Icon"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: reduce ? 0 : 0.2, ease: CALM }}
              className="w-10 h-10 object-contain rounded-xl shadow-2xs hover:scale-105 transition-transform cursor-pointer"
              onClick={() => setCollapsed(false)}
              title="Expand Sidebar"
            />
          )}
        </AnimatePresence>
      </div>

      {/* 2. CENTER ZONE: Navigation links (Centered when closed via my-auto, scrollable from the top when expanded) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-3 custom-scrollbar flex flex-col">
        <div className="my-auto space-y-2.5 w-full py-1">
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            const hasSubs = Boolean(group.subItems && group.subItems.length > 0);
            const isExpanded = Boolean(openSubmenus[group.id]);
            const active = isGroupActive(group);

            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => handleMouseEnterGroup(group)}
                onMouseLeave={handleMouseLeaveGroup}
              >
                {/* Group Parent Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (hasSubs) {
                      if (collapsed) {
                        setCollapsed(false);
                        setOpenSubmenus({ [group.id]: true });
                      } else {
                        toggleSubmenu(group.id);
                      }
                    } else {
                      handleNavigation(group);
                    }
                  }}
                  className={`group relative w-full flex items-center rounded-2xl transition-colors duration-200 cursor-pointer outline-none focus:outline-none focus:ring-0 active:outline-none ${collapsed
                    ? "h-12 w-12 mx-auto justify-center"
                    : "h-12 px-2.5 justify-between"
                    } ${active
                      ? "text-[#1E2B8F]"
                      : "text-slate-700 hover:bg-slate-100/70 hover:text-slate-950"
                    }`}
                  title={collapsed ? group.label : undefined}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{ duration: reduce ? 0 : 0.4, ease: EXPO }}
                      className="absolute inset-0 rounded-2xl bg-[#EBF0FC]/80 shadow-2xs pointer-events-none"
                    />
                  )}
                  <div className="relative z-[1] flex items-center gap-3 truncate">
                    {/* Icon badge container for alignment & identification */}
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${active
                        ? "bg-[#1E2B8F] text-white shadow-xs"
                        : "bg-slate-100/70 text-slate-600 group-hover:bg-white group-hover:text-slate-900 group-hover:shadow-2xs"
                        }`}
                    >
                      <GroupIcon
                        strokeWidth={active ? 2.2 : 1.9}
                        className={collapsed ? "w-5 h-5" : "w-4.5 h-4.5"}
                      />
                    </div>

                    {!collapsed && (
                      <span
                        className={`text-[14px] leading-snug tracking-[-0.01em] truncate ${active ? "font-bold text-[#1E2B8F]" : "font-semibold text-slate-700 group-hover:text-slate-950"
                          }`}
                      >
                        {group.label}
                      </span>
                    )}
                  </div>

                  {!collapsed && hasSubs && (
                    <motion.span
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: reduce ? 0 : 0.25, ease: CALM }}
                      className="relative z-[1] mr-1 flex items-center justify-center"
                    >
                      <ChevronDown
                        strokeWidth={2}
                        className={`w-4 h-4 transition-colors ${isExpanded ? "text-[#1E2B8F]" : "text-slate-400 group-hover:text-slate-600"}`}
                      />
                    </motion.span>
                  )}
                </button>

                {/* Collapsed State: Floating Flyout Popover Menu */}
                <AnimatePresence>
                  {collapsed && hoveredFlyout?.id === group.id && hasSubs && (
                    <motion.div
                      initial={{ opacity: 0, x: -8, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -6, scale: 0.97 }}
                      transition={{ duration: reduce ? 0 : 0.22, ease: EXPO }}
                      className="absolute left-[68px] top-0 z-50 w-60 bg-white rounded-2xl border border-slate-200/90 shadow-[0_16px_40px_rgba(0,0,0,0.12)] p-2.5"
                      onMouseEnter={() => {
                        if (flyoutTimeoutRef.current) clearTimeout(flyoutTimeoutRef.current);
                      }}
                      onMouseLeave={handleMouseLeaveGroup}
                    >
                    <div className="px-3 py-1.5 text-[11.5px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1.5">
                      {group.label}
                    </div>
                    <div className="space-y-1">
                      {group.subItems?.map((sub) => {
                        const SubIcon = sub.icon || Shapes;
                        const isSubActive = isItemActive(sub);

                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              handleNavigation(sub);
                              setHoveredFlyout(null);
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] transition-all text-left cursor-pointer outline-none focus:outline-none focus:ring-0 ${isSubActive
                              ? "bg-[#EBF0FC] text-[#1E2B8F] font-bold shadow-2xs"
                              : "text-slate-700 hover:bg-slate-50 hover:text-slate-950 font-medium"
                              }`}
                          >
                            <SubIcon
                              strokeWidth={isSubActive ? 2.2 : 1.9}
                              className={`w-4.5 h-4.5 flex-shrink-0 ${isSubActive ? "text-[#1E2B8F]" : "text-slate-500"}`}
                            />
                            <span className="truncate">{sub.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Expanded State: Tree-Branch Submenus with generous spacing */}
                <AnimatePresence initial={false}>
                  {!collapsed && hasSubs && isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.32, ease: CALM }}
                      className="overflow-hidden"
                    >
                      <div className="ml-7 pl-4 border-l-2 border-slate-200/90 py-2 mt-1 space-y-1.5">
                    {group.subItems?.map((sub) => {
                      const isSubActive = isItemActive(sub);
                      const SubIcon = sub.icon || Shapes;

                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => handleNavigation(sub)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] transition-all text-left cursor-pointer outline-none focus:outline-none focus:ring-0 active:outline-none ${isSubActive
                            ? "bg-[#EBF0FC] text-[#1E2B8F] font-bold shadow-2xs"
                            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 font-medium"
                            }`}
                        >
                          <SubIcon
                            strokeWidth={isSubActive ? 2.2 : 1.9}
                            className={`w-4 h-4 flex-shrink-0 ${isSubActive ? "text-[#1E2B8F]" : "text-slate-400"}`}
                          />
                          <span className="truncate">{sub.label}</span>
                        </button>
                      );
                    })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. BOTTOM ZONE: Collapse Button with clean icon & label */}
      <div className="p-4 justify-center border-t border-slate-100 flex justify-center flex-shrink-0">
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className={`h-11 rounded-xl text-[13.5px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 transition-all flex items-center justify-center cursor-pointer outline-none focus:outline-none focus:ring-0 ${collapsed ? "w-11" : "w-full px-3.5 justify-between"
            }`}
          title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {!collapsed ? (
            <>
              <div className="flex items-center gap-2.5">
                <ChevronLeft strokeWidth={2.2} className="w-4.5 h-4.5 text-slate-500" />
                <span className="text-[13.5px] font-semibold text-slate-700">Collapse</span>
              </div>
            </>
          ) : (
            <ChevronRight strokeWidth={2.2} className="w-4.5 h-4.5 text-slate-500" />
          )}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
