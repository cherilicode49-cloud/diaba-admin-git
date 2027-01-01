export interface SubAdmin {
  id: string | number;
  name: string;
  email: string;
  mobileNumber: string;
  countryCode?: string;
  status?: "Active" | "Inactive" | string;
  created_at?: string;
  updated_at?: string;
}

export interface SubAdminFormData {
  id?: string | number;
  name: string;
  email: string;
  mobileNumber: string;
  countryCode?: string;
  password?: string;
}

export interface ChatAgent {
  id: string | number;
  name: string;
  email: string;
  mobileNumber: string;
  countryCode?: string;
  status?: "Active" | "Inactive" | string;
  created_at?: string;
  updated_at?: string;
}

export interface ChatAgentFormData {
  id?: string | number;
  name: string;
  email: string;
  mobileNumber: string;
  countryCode?: string;
  password?: string;
}

export interface AssignedCustomer {
  id: string | number;
  name: string;
  email?: string;
  mobileNumber?: string;
  countryCode?: string;
  created_at?: string;
}

export interface ModulePermission {
  view: boolean;
  create?: boolean;
  update?: boolean;
  delete?: boolean;
}

export interface ModulePermissionsState {
  [moduleName: string]: ModulePermission;
}

export interface PolicyData {
  id: string;
  content: string;
}

export interface AppDynamicData {
  id: string;
  app_version: string;
  release_note: string;
}

export interface ImportantNoteData {
  id: string;
  note: string;
  note_french: string;
  status: "Active" | "Inactive";
}

export interface ContainerTermsData {
  id: string;
  terms_en: string;
  terms_fr: string;
  status: "Active" | "Inactive";
}

export type AppVersionPlatform = "android" | "ios";

export interface AppVersionConfig {
  id: number;
  platform: AppVersionPlatform;
  latest_version: string;
  min_supported_version: string;
  is_force_update: boolean;
  update_title: string;
  release_notes: string;
  store_url: string;
  is_maintenance_mode: boolean;
  maintenance_message: string;
  created_at?: string;
  updated_at?: string;
}

export interface AppVersionFormData {
  platform: AppVersionPlatform;
  latest_version: string;
  min_supported_version: string;
  is_force_update: boolean;
  update_title: string;
  release_notes: string;
  store_url: string;
  is_maintenance_mode: boolean;
  maintenance_message: string;
}

