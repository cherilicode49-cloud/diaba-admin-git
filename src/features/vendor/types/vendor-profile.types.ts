// src/features/vendor/types/vendor-profile.types.ts

export interface VendorProfileData {
  id?: number | string;
  company_name: string;
  vendor_name: string;
  business_type?: string;
  legal_form?: string;
  category_name?: string;
  company_start_date?: string;
  total_employee?: string | number;
  production_capacity?: string | number;
  email: string;
  phone_number: string;
  website?: string;
  country?: string;
  city?: string;
  office_address?: string;
  is_verify?: string;
  status?: string;
  created_at?: string;
  lastLoginDate?: string;
  profile_image?: string;
  logo?: string;
}

export interface SupportTicketFormData {
  subject: string;
  priority: "Low" | "Medium" | "High";
  category?: string;
  description: string;
}
