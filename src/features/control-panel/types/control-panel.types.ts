import { LucideIcon } from "lucide-react";

export type ControlPanelTabKey =
  | "category"
  | "subcategory"
  | "producttype"
  | "packagingby"
  | "tags";

export interface ControlPanelTabItem {
  key: ControlPanelTabKey;
  label: string;
  icon: LucideIcon;
  description: string;
  aliases: string[];
  permissionModule: string;
}

export interface CategoryItem {
  id: number | string;
  category: string;
  category_image?: string;
  status?: string;
  created_at?: string;
}

export interface SubCategoryItem {
  id: number | string;
  category_id: number | string;
  category_name?: string;
  subcategory: string;
  status?: string;
  created_at?: string;
}

export interface ProductTypeItem {
  id: number | string;
  product_type: string;
  status?: string;
  created_at?: string;
}

export interface PackagingItem {
  id: number | string;
  packaging_type: string;
  status?: string;
  created_at?: string;
}

export interface TagItem {
  id: number | string;
  tag_name: string;
  status?: string;
  created_at?: string;
}
