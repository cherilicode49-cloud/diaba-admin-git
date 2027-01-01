import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ControlPanelTabKey } from "../types/control-panel.types";
import { useCategories } from "./useCategories";
import { useSubCategories } from "./useSubCategories";
import { useProductTypes } from "./useProductTypes";
import { usePackaging } from "./usePackaging";
import { useTags } from "./useTags";

const TAB_ALIASES: Record<string, ControlPanelTabKey> = {
  category: "category",
  categories: "category",
  masters: "category",
  "masters/category": "category",
  "control-panel": "category",

  subcategory: "subcategory",
  subcategories: "subcategory",
  "sub-category": "subcategory",
  "sub_category": "subcategory",
  "masters/subcategory": "subcategory",

  producttype: "producttype",
  "product-type": "producttype",
  "product_type": "producttype",
  "product-types": "producttype",
  "masters/producttype": "producttype",

  packagingby: "packagingby",
  packaging: "packagingby",
  "packaging-by": "packagingby",
  "packaging_by": "packagingby",
  "product-packaging": "packagingby",
  "masters/packagingby": "packagingby",

  tags: "tags",
  tag: "tags",
  "product-tags": "tags",
};

export const useControlPanel = (initialTab?: string) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Tab resolution logic
  const resolveTab = useCallback((rawTab?: string): ControlPanelTabKey => {
    if (!rawTab) return "category";
    const normalized = rawTab.toLowerCase().trim();
    return TAB_ALIASES[normalized] || "category";
  }, []);

  const [activeTab, setActiveTabState] = useState<ControlPanelTabKey>(() =>
    resolveTab(initialTab)
  );

  useEffect(() => {
    if (initialTab) {
      const resolved = resolveTab(initialTab);
      if (resolved !== activeTab) {
        setActiveTabState(resolved);
      }
    }
  }, [initialTab, resolveTab, activeTab]);

  const handleTabChange = useCallback(
    (newTab: ControlPanelTabKey) => {
      setActiveTabState(newTab);
      const isSubAdmin = location.pathname.includes("/subadmin");
      const basePrefix = isSubAdmin ? "/dashboard/subadmin" : "/dashboard/admin";

      if (newTab === "tags") {
        navigate(`${basePrefix}/tags`);
      } else {
        navigate(`${basePrefix}/masters/${newTab}`);
      }
    },
    [location.pathname, navigate]
  );

  return {
    activeTab,
    setActiveTab: handleTabChange,
    // React Query Submodule Hooks available for direct use
    useCategories,
    useSubCategories,
    useProductTypes,
    usePackaging,
    useTags,
  };
};

export default useControlPanel;
