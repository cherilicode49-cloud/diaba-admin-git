import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Shield,
  Save,
  RotateCcw,
  Search,
  ArrowLeft,
  LayoutDashboard,
  Store,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Tag,
  Warehouse,
  Plane,
  Globe,
  TicketPercent,
  Sparkles,
  HelpCircle,
  Headset,
  MessageSquare,
  Settings,
  Check,
  X,
  Lock,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePermissions } from "../hooks";
import { ModulePermission, ModulePermissionsState } from "../types";

interface ModuleConfig {
  key: string;
  label: string;
  desc: string;
  category: "Core & Commerce" | "Logistics & Supply Chain" | "Marketing & Growth" | "Support & Administration";
  icon: React.ElementType;
  permissions: ("view" | "create" | "update" | "delete")[];
}

const MODULE_CONFIGS: ModuleConfig[] = [
  // Core & Commerce
  {
    key: "dashboard",
    label: "Dashboard",
    desc: "Executive analytics, orders pipeline, KPIs, and operational charts",
    category: "Core & Commerce",
    icon: LayoutDashboard,
    permissions: ["view"],
  },
  {
    key: "vendor",
    label: "Vendors Management",
    desc: "Supplier onboarding, approval workflows, verification, and catalog access",
    category: "Core & Commerce",
    icon: Store,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "product",
    label: "Products Catalog",
    desc: "Product listings, variations, pricing tiers, and pending approval queues",
    category: "Core & Commerce",
    icon: Package,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "categories",
    label: "Control Panel & Categories",
    desc: "Product categories, subcategories, banner placements, and system taxonomy",
    category: "Core & Commerce",
    icon: FolderTree,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "order",
    label: "Orders Management",
    desc: "Customer purchase orders, fulfillment lifecycle, and shipping status",
    category: "Core & Commerce",
    icon: ShoppingCart,
    permissions: ["view"],
  },
  {
    key: "user",
    label: "Customers Directory",
    desc: "Customer profiles, account verifications, B2B parameters, and order history",
    category: "Core & Commerce",
    icon: Users,
    permissions: ["view"],
  },
  {
    key: "tags",
    label: "Product Tags",
    desc: "Classification keywords, search metadata tags, and product associations",
    category: "Core & Commerce",
    icon: Tag,
    permissions: ["view", "create", "update", "delete"],
  },

  // Logistics & Supply Chain
  {
    key: "warehouse",
    label: "Warehouses Management",
    desc: "Fulfillment hubs, physical storage facilities, and warehouse managers",
    category: "Logistics & Supply Chain",
    icon: Warehouse,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "cargo",
    label: "Cargo & Shipping Routes",
    desc: "Air, sea, and road freight cargo routes, timelines, and tracking statuses",
    category: "Logistics & Supply Chain",
    icon: Plane,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "country",
    label: "Countries & Shipping Rates",
    desc: "Destination countries, weight brackets, per-kg pricing, and customs fees",
    category: "Logistics & Supply Chain",
    icon: Globe,
    permissions: ["view", "create", "update", "delete"],
  },

  // Marketing & Growth
  {
    key: "promocode",
    label: "Promo Codes & Discounts",
    desc: "Promotional discount codes, percentage vouchers, and expiration limits",
    category: "Marketing & Growth",
    icon: TicketPercent,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "influencer",
    label: "Influencer Partners",
    desc: "Affiliate creators, referral codes, commission tracking, and campaigns",
    category: "Marketing & Growth",
    icon: Sparkles,
    permissions: ["view", "create", "update", "delete"],
  },

  // Support & Administration
  {
    key: "inquiry",
    label: "Product Inquiries",
    desc: "Customer product sourcing requests, price inquiries, and quotation replies",
    category: "Support & Administration",
    icon: HelpCircle,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "support",
    label: "Support Chat & Inquiries",
    desc: "Real-time support chat messages, customer issue handling, and ticket status",
    category: "Support & Administration",
    icon: Headset,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "chatAgent",
    label: "Chat Support Agents",
    desc: "Chat agent team profiles, active conversation routing, and customer assignments",
    category: "Support & Administration",
    icon: MessageSquare,
    permissions: ["view", "create", "update", "delete"],
  },
  {
    key: "settings",
    label: "System Settings",
    desc: "Platform legal policies, version release notes, and broadcast announcements",
    category: "Support & Administration",
    icon: Settings,
    permissions: ["view", "create", "update", "delete"],
  },
];

const CATEGORIES = [
  "All",
  "Core & Commerce",
  "Logistics & Supply Chain",
  "Marketing & Growth",
  "Support & Administration",
] as const;

export const PermissionsManager: React.FC = () => {
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  const [selectedSubAdminId, setSelectedSubAdminId] = useState<string>(routeId || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const {
    permissions,
    setPermissions,
    subAdminList,
    loading,
    saving,
    fetchPermissions,
    savePermissions,
  } = usePermissions(selectedSubAdminId);

  useEffect(() => {
    if (routeId) {
      setSelectedSubAdminId(routeId);
    } else if (subAdminList.length > 0 && !selectedSubAdminId) {
      setSelectedSubAdminId(String(subAdminList[0].id));
    }
  }, [routeId, subAdminList, selectedSubAdminId]);

  const handleSubAdminChange = (newId: string) => {
    setSelectedSubAdminId(newId);
    navigate(`/dashboard/admin/subadmin/permissions/${newId}`);
  };

  const selectedAdminObj = useMemo(() => {
    return subAdminList.find((a) => String(a.id) === String(selectedSubAdminId));
  }, [subAdminList, selectedSubAdminId]);

  // Handle single permission toggle with smart dependency
  const handlePermissionChange = (
    moduleKey: string,
    permissionType: keyof ModulePermission,
    value: boolean
  ) => {
    setPermissions((prev) => {
      const currentMod = { ...(prev[moduleKey] || { view: false }) };

      if (permissionType === "view") {
        if (!value) {
          // If view disabled, disable everything
          currentMod.view = false;
          if (currentMod.create !== undefined) currentMod.create = false;
          if (currentMod.update !== undefined) currentMod.update = false;
          if (currentMod.delete !== undefined) currentMod.delete = false;
        } else {
          currentMod.view = true;
        }
      } else {
        // If enabling create/update/delete, auto-enable view
        if (value) {
          currentMod[permissionType] = true;
          currentMod.view = true;
        } else {
          currentMod[permissionType] = false;
        }
      }

      return { ...prev, [moduleKey]: currentMod };
    });
  };

  // Toggle all permissions for a specific module
  const handleToggleModuleAll = (moduleKey: string, enable: boolean) => {
    const config = MODULE_CONFIGS.find((m) => m.key === moduleKey);
    setPermissions((prev) => {
      const currentMod: ModulePermission = { view: enable };
      if (config?.permissions.includes("create")) currentMod.create = enable;
      if (config?.permissions.includes("update")) currentMod.update = enable;
      if (config?.permissions.includes("delete")) currentMod.delete = enable;
      return { ...prev, [moduleKey]: currentMod };
    });
  };

  // Batch actions across all modules
  const handleGrantAll = () => {
    const updated: ModulePermissionsState = {};
    MODULE_CONFIGS.forEach((mod) => {
      if (mod.permissions.length === 1) {
        updated[mod.key] = { view: true };
      } else {
        updated[mod.key] = { view: true, create: true, update: true, delete: true };
      }
    });
    setPermissions(updated);
  };

  const handleReadOnlyAll = () => {
    const updated: ModulePermissionsState = {};
    MODULE_CONFIGS.forEach((mod) => {
      if (mod.permissions.length === 1) {
        updated[mod.key] = { view: true };
      } else {
        updated[mod.key] = { view: true, create: false, update: false, delete: false };
      }
    });
    setPermissions(updated);
  };

  const handleRevokeAll = () => {
    const updated: ModulePermissionsState = {};
    MODULE_CONFIGS.forEach((mod) => {
      if (mod.permissions.length === 1) {
        updated[mod.key] = { view: false };
      } else {
        updated[mod.key] = { view: false, create: false, update: false, delete: false };
      }
    });
    setPermissions(updated);
  };

  // Filter modules by search and category
  const filteredModules = useMemo(() => {
    return MODULE_CONFIGS.filter((mod) => {
      const matchesSearch =
        mod.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mod.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mod.key.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || mod.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  // Group modules by category
  const groupedModules = useMemo(() => {
    const groups: { [key: string]: ModuleConfig[] } = {};
    filteredModules.forEach((mod) => {
      if (!groups[mod.category]) {
        groups[mod.category] = [];
      }
      groups[mod.category].push(mod);
    });
    return groups;
  }, [filteredModules]);

  // Helper for access status badge
  const getModuleStatusBadge = (mod: ModuleConfig) => {
    const p = permissions[mod.key];
    if (!p?.view) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          <Lock className="w-3 h-3 text-slate-400" />
          No Access
        </span>
      );
    }
    if (mod.permissions.length === 1) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <Unlock className="w-3 h-3 text-blue-500" />
          View Only
        </span>
      );
    }
    const isFull = p.create && p.update && p.delete;
    if (isFull) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <Check className="w-3 h-3 text-emerald-600" />
          Full Access
        </span>
      );
    }
    const isReadOnly = !p.create && !p.update && !p.delete;
    if (isReadOnly) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <Unlock className="w-3 h-3 text-blue-500" />
          Read Only
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        Custom
      </span>
    );
  };

  const isModuleFullyEnabled = (mod: ModuleConfig) => {
    const p = permissions[mod.key];
    if (!p?.view) return false;
    if (mod.permissions.includes("create") && !p.create) return false;
    if (mod.permissions.includes("update") && !p.update) return false;
    if (mod.permissions.includes("delete") && !p.delete) return false;
    return true;
  };

  return (
    <div className="space-y-5">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate("/dashboard/admin/subadmin")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sub-Admins
            </button>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-600" />
              Role &amp; Permissions Matrix
            </h1>
            <p className="text-xs text-slate-500">
              Manage module authorization levels (View, Create, Update, Delete) for sub-administrators
            </p>
          </div>

          {/* SubAdmin Selector & Primary Save Button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-64">
              <Select
                value={selectedSubAdminId}
                onValueChange={handleSubAdminChange}
              >
                <SelectTrigger className="rounded-xl border-slate-200 bg-slate-50/50 font-medium text-xs h-10">
                  <SelectValue placeholder="Select Sub-Admin" />
                </SelectTrigger>
                <SelectContent className="rounded-xl max-h-60">
                  {subAdminList.map((adm) => (
                    <SelectItem key={adm.id} value={String(adm.id)}>
                      {adm.name} ({adm.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={() => savePermissions(selectedSubAdminId)}
              disabled={saving || !selectedSubAdminId}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-5 h-10 shadow-xs flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> {saving ? "Saving Changes..." : "Save Permissions"}
            </Button>
          </div>
        </div>

        {/* Filter & Batch Controls Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-5 mt-5 border-t border-slate-100">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white shadow-2xs"
                    : "bg-slate-100/70 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search & Reset */}
          <div className="flex items-center gap-2 self-end md:self-auto w-full md:w-auto">
            <div className="relative flex-1 md:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search modules..."
                className="pl-8 h-9 text-xs rounded-xl border-slate-200 bg-slate-50/50"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fetchPermissions(selectedSubAdminId)}
              className="h-9 rounded-xl text-xs text-slate-600 hover:text-slate-900 border-slate-200"
            >
              <RotateCcw className="w-3 h-3 mr-1" /> Reset
            </Button>
          </div>
        </div>

        {/* Global Batch Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-slate-100/60">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            Batch Actions:
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGrantAll}
            className="h-7 text-[11px] font-semibold rounded-lg border-emerald-200 bg-emerald-50/40 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
          >
            Grant Full Access
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReadOnlyAll}
            className="h-7 text-[11px] font-semibold rounded-lg border-blue-200 bg-blue-50/40 text-blue-700 hover:bg-blue-100 hover:text-blue-800"
          >
            Set Read-Only All
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRevokeAll}
            className="h-7 text-[11px] font-semibold rounded-lg border-rose-200 bg-rose-50/40 text-rose-700 hover:bg-rose-100 hover:text-rose-800"
          >
            Revoke All Access
          </Button>
        </div>
      </div>

      {/* Permissions Matrix Table */}
      {loading ? (
        <div className="py-24 text-center text-slate-500 space-y-3 bg-white rounded-2xl border border-slate-200/80">
          <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Loading permissions for {selectedAdminObj?.name || "Sub-Admin"}...</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Module &amp; Functional Area</th>
                  <th className="py-3.5 px-4 text-center w-28">View</th>
                  <th className="py-3.5 px-4 text-center w-28">Create</th>
                  <th className="py-3.5 px-4 text-center w-28">Update</th>
                  <th className="py-3.5 px-4 text-center w-28">Delete</th>
                  <th className="py-3.5 px-6 text-right w-36">Toggle All</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {Object.keys(groupedModules).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-xs text-slate-400">
                      No matching modules found for "{searchQuery}".
                    </td>
                  </tr>
                ) : (
                  Object.entries(groupedModules).map(([category, mods]) => (
                    <React.Fragment key={category}>
                      {/* Category Header Row */}
                      <tr className="bg-slate-50/50 border-y border-slate-200/60">
                        <td
                          colSpan={6}
                          className="py-2.5 px-6 text-[11px] font-bold uppercase tracking-wider text-slate-600"
                        >
                          {category} ({mods.length})
                        </td>
                      </tr>

                      {/* Module Rows */}
                      {mods.map((mod) => {
                        const Icon = mod.icon;
                        const perm = permissions[mod.key] || { view: false };
                        const hasFull = isModuleFullyEnabled(mod);

                        return (
                          <tr
                            key={mod.key}
                            className={`transition-colors hover:bg-slate-50/60 ${
                              !perm.view ? "opacity-75" : ""
                            }`}
                          >
                            {/* Module Info */}
                            <td className="py-3.5 px-6">
                              <div className="flex items-center gap-3.5">
                                <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/70 text-slate-700 flex items-center justify-center shrink-0">
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div className="space-y-0.5 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-slate-900 truncate">
                                      {mod.label}
                                    </span>
                                    {getModuleStatusBadge(mod)}
                                  </div>
                                  <p className="text-xs text-slate-500 line-clamp-1 max-w-md">
                                    {mod.desc}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* View Toggle */}
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex justify-center">
                                <Switch
                                  checked={Boolean(perm.view)}
                                  onCheckedChange={(val) =>
                                    handlePermissionChange(mod.key, "view", val)
                                  }
                                  className="data-[state=checked]:bg-indigo-600"
                                />
                              </div>
                            </td>

                            {/* Create Toggle */}
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex justify-center">
                                {mod.permissions.includes("create") ? (
                                  <Switch
                                    checked={Boolean(perm.create && perm.view)}
                                    disabled={!perm.view}
                                    onCheckedChange={(val) =>
                                      handlePermissionChange(mod.key, "create", val)
                                    }
                                    className="data-[state=checked]:bg-emerald-600 disabled:opacity-30"
                                  />
                                ) : (
                                  <span className="text-xs text-slate-300 font-bold">—</span>
                                )}
                              </div>
                            </td>

                            {/* Update Toggle */}
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex justify-center">
                                {mod.permissions.includes("update") ? (
                                  <Switch
                                    checked={Boolean(perm.update && perm.view)}
                                    disabled={!perm.view}
                                    onCheckedChange={(val) =>
                                      handlePermissionChange(mod.key, "update", val)
                                    }
                                    className="data-[state=checked]:bg-blue-600 disabled:opacity-30"
                                  />
                                ) : (
                                  <span className="text-xs text-slate-300 font-bold">—</span>
                                )}
                              </div>
                            </td>

                            {/* Delete Toggle */}
                            <td className="py-3.5 px-4 text-center">
                              <div className="flex justify-center">
                                {mod.permissions.includes("delete") ? (
                                  <Switch
                                    checked={Boolean(perm.delete && perm.view)}
                                    disabled={!perm.view}
                                    onCheckedChange={(val) =>
                                      handlePermissionChange(mod.key, "delete", val)
                                    }
                                    className="data-[state=checked]:bg-rose-600 disabled:opacity-30"
                                  />
                                ) : (
                                  <span className="text-xs text-slate-300 font-bold">—</span>
                                )}
                              </div>
                            </td>

                            {/* Quick Toggle Column */}
                            <td className="py-3.5 px-6 text-right">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleToggleModuleAll(mod.key, !hasFull)}
                                className={`h-8 px-2.5 rounded-lg text-xs font-semibold ${
                                  hasFull
                                    ? "text-rose-600 hover:bg-rose-50"
                                    : "text-indigo-600 hover:bg-indigo-50"
                                }`}
                              >
                                {hasFull ? "Revoke" : "Grant All"}
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionsManager;
