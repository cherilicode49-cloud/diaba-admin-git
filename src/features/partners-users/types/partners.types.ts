export interface VendorItem {
  id: number | string;
  company_name: string;
  vendor_name: string;
  email: string;
  phone_number: string;
  category_name?: string;
  subcategory_name?: string;
  city?: string | null;
  country?: string | null;
  office_address?: string | null;
  is_verify?: "Approved" | "Pending" | "Rejected" | string;
  reject_reason?: string | null;
  status: "Active" | "Inactive" | "approved" | "pending" | "rejected" | string;
  business_type?: string | null;
  businessType?: string;
  created_at?: string;
}

export interface CustomerItem {
  id: number | string;
  name: string;
  email: string | null;
  mobileNumber?: string;
  countryCode?: string;
  country?: string | null;
  city?: string | null;
  status?: "Active" | "Inactive" | string;
  is_deleted?: boolean;
  deleted_at?: string | null;
  deviceType?: "ios" | "android" | string;
  device_type?: "Mobile" | "Desktop" | string;
  deviceId?: string | null;
  lastLoginDate?: string | null;
  last_login?: string;
  created_at?: string;
  created_at_datetime?: string;
  order_count?: number;
}

export interface InfluencerItem {
  id: number | string;
  name: string;
  mobileNumber: string;
  email: string;
  commission: string | number;
  status: "Active" | "Inactive" | string;
  created_at?: string;
}

export interface InfluencerFormData {
  id?: number | string;
  name: string;
  mobileNumber: string;
  email: string;
  commission: string | number;
}
