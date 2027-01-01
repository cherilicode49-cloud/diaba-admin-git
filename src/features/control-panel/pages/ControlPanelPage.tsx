import React from "react";
import { useControlPanel } from "../hooks/useControlPanel";
import CategoryManagement from "./CategoryManagement";
import SubCategoryManagement from "./SubCategoryManagement";
import ProductTypeManagement from "./ProductTypeManagement";
import PackagingByManagement from "./PackagingByManagement";
import TagsManagement from "./TagsManagement";

interface ControlPanelPageProps {
  initialTab?: string;
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const ControlPanelPage: React.FC<ControlPanelPageProps> = ({
  initialTab,
  permissions,
  userRole,
  loadingPermissions,
}) => {
  const { activeTab } = useControlPanel(initialTab);

  const commonProps = {
    permissions,
    userRole,
    loadingPermissions,
  };

  switch (activeTab) {
    case "subcategory":
      return <SubCategoryManagement {...commonProps} />;
    case "producttype":
      return <ProductTypeManagement {...commonProps} />;
    case "packagingby":
      return <PackagingByManagement {...commonProps} />;
    case "tags":
      return <TagsManagement {...commonProps} />;
    case "category":
    default:
      return <CategoryManagement {...commonProps} />;
  }
};

export default ControlPanelPage;
