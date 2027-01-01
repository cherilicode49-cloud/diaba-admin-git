export interface Banner {
  id: string;
  banner_type: "container" | "inquiry" | "marketing_popup" | string;
  language: "en" | "fr" | string;
  banner_for?: string;
  title: string;
  status: "active" | "inactive" | string;
  image?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BannerFormData {
  id?: string;
  banner_type: string;
  language: string;
  banner_for?: string;
  title: string;
  status: string;
  image: File | null;
  image_url: string;
}

export interface PromoCode {
  id: string | number;
  promocode: string;
  influencer?: string | number;
  influencer_name?: string;
  product?: string | number;
  product_id?: string | number | null;
  product_name?: string;
  product_code?: string;
  product_image?: string | null;
  promocode_type?: string;
  discount: string | number;
  status?: string;
  created_at?: string;
  updated_at?: string;
  no_of_promocode?: string | number;
  remaining_promocode?: string | number;
  expiry_date?: string | null;
}

export interface PromoCodeFormData {
  promocode: string;
  influencer: string;
  discount: string | number;
  expiry_date: string;
  no_of_promocode: string;
  product: string;
  product_id: number | string | null;
}

export interface PaymentCargoBanner {
  id: string | number;
  banner: string | File | null;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PaymentCargoBannerFormData {
  id?: string | number;
  banner: File | null;
  banner_preview?: string;
}
