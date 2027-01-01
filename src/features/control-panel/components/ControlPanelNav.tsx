import React from "react";
import { FolderTree, Layers, Package, Box, Tag } from "lucide-react";
import { ControlPanelTabKey, ControlPanelTabItem } from "../types/control-panel.types";

export const CONTROL_PANEL_TABS: ControlPanelTabItem[] = [
  {
    key: "category",
    label: "Categories",
    icon: FolderTree,
    description: "Manage top-level store categories",
    aliases: ["category", "categories", "masters"],
    permissionModule: "masters",
  },
  {
    key: "subcategory",
    label: "Sub Categories",
    icon: Layers,
    description: "Manage nested catalog subcategories",
    aliases: ["subcategory", "subcategories"],
    permissionModule: "masters",
  },
  {
    key: "producttype",
    label: "Product Types",
    icon: Package,
    description: "Configure product classification types",
    aliases: ["producttype", "product-types"],
    permissionModule: "masters",
  },
  {
    key: "packagingby",
    label: "Product Packaging",
    icon: Box,
    description: "Manage standard packaging dimensions and options",
    aliases: ["packagingby", "packaging"],
    permissionModule: "masters",
  },
  {
    key: "tags",
    label: "Product Tags",
    icon: Tag,
    description: "Manage search and filtering tags for products",
    aliases: ["tags", "tag"],
    permissionModule: "tags",
  },
];

interface ControlPanelNavProps {
  activeTab: ControlPanelTabKey;
  onTabChange: (key: ControlPanelTabKey) => void;
}

export const ControlPanelNav: React.FC<ControlPanelNavProps> = ({
  activeTab,
  onTabChange,
}) => {
  const currentTab = CONTROL_PANEL_TABS.find((t) => t.key === activeTab) || CONTROL_PANEL_TABS[0];
  const CurrentIcon = currentTab.icon;

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <CurrentIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {currentTab.label}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentTab.description}
            </p>
          </div>
        </div>

        {/* Capsule Navigation */}
        <nav className="flex items-center bg-[#f0f2f7] p-1.5 rounded-2xl sm:rounded-full border border-slate-200/70 shadow-inner overflow-x-auto gap-1">
          {CONTROL_PANEL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;

            return (
              <button
                key={tab.key}
                onClick={() => onTabChange(tab.key)}
                className={`relative px-4 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all duration-200 flex items-center gap-2 whitespace-nowrap select-none ${
                  isActive
                    ? "bg-white text-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
                    : "text-slate-500 hover:text-slate-900 hover:bg-white/40"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-slate-900" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="h-px bg-slate-200/80 w-full" />
    </div>
  );
};
