
-- Create vendors table with all registration details
CREATE TABLE public.vendors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  head_office_address TEXT NOT NULL,
  business_type TEXT NOT NULL DEFAULT 'Manufacturer',
  legal_form TEXT NOT NULL DEFAULT 'LLC',
  incorporation_date DATE NOT NULL,
  total_employees INTEGER NOT NULL,
  production_capacity TEXT,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  operational_addresses JSONB DEFAULT '[]',
  
  -- Additional contact information
  legal_representative_name TEXT,
  phone_number TEXT,
  company_website TEXT,
  social_media_profiles JSONB DEFAULT '{}',
  
  -- Bank details
  bank_details JSONB DEFAULT '{}',
  
  -- Document URLs (will be stored in Supabase Storage)
  business_license_url TEXT,
  representative_id_url TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create products table with comprehensive details
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  
  -- Basic Product Details
  product_name TEXT NOT NULL,
  product_code TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT,
  description TEXT,
  unit_of_measure TEXT NOT NULL,
  product_images JSONB DEFAULT '[]',
  
  -- Specifications
  material TEXT,
  dimensions JSONB DEFAULT '{}', -- {length, width, height}
  weight DECIMAL,
  color TEXT,
  
  -- Production & Inventory Settings
  min_order_quantity INTEGER NOT NULL,
  max_order_quantity INTEGER,
  min_stock_level INTEGER NOT NULL,
  max_stock_level INTEGER,
  current_stock INTEGER DEFAULT 0,
  
  -- Cost & Pricing
  cost_per_unit DECIMAL NOT NULL,
  standard_price DECIMAL NOT NULL,
  bulk_pricing_tiers JSONB DEFAULT '[]',
  currency TEXT NOT NULL DEFAULT 'USD',
  
  -- Other Info
  warehouse_location TEXT,
  
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  views_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL NOT NULL,
  total_amount DECIMAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  shipping_address TEXT NOT NULL,
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  recipient_type TEXT NOT NULL CHECK (recipient_type IN ('admin', 'vendor')),
  recipient_id UUID, -- NULL for admin notifications, vendor_id for vendor notifications
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('info', 'success', 'warning', 'error')),
  is_read BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create support tickets table
CREATE TABLE public.support_tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  admin_response TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create analytics table for tracking
CREATE TABLE public.analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('product_view', 'order_placed', 'sale_completed')),
  event_data JSONB DEFAULT '{}',
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create categories table for better organization
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  parent_id UUID REFERENCES public.categories(id),
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create admin users table (separate from vendors)
CREATE TABLE public.admin_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  is_active BOOLEAN DEFAULT TRUE,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Insert default categories
INSERT INTO public.categories (name, description) VALUES
('Industrial Equipment', 'Heavy machinery and industrial tools'),
('Electronics', 'Electronic devices and components'),
('Machinery Parts', 'Spare parts and components'),
('Automotive', 'Automotive parts and accessories'),
('Construction', 'Construction materials and equipment');

-- Insert default admin user
INSERT INTO public.admin_users (email, password, name) VALUES
('admin@diaba.com', 'admin123', 'System Administrator');

-- Create storage buckets for files
INSERT INTO storage.buckets (id, name, public) VALUES 
('vendor-documents', 'vendor-documents', FALSE),
('product-images', 'product-images', TRUE);

-- Enable Row Level Security
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Create permissive policies for now (will be refined later)
CREATE POLICY "Allow all access to vendors" ON public.vendors FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to products" ON public.products FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to orders" ON public.orders FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to notifications" ON public.notifications FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to support_tickets" ON public.support_tickets FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to analytics" ON public.analytics FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to categories" ON public.categories FOR ALL USING (TRUE) WITH CHECK (TRUE);
CREATE POLICY "Allow all access to admin_users" ON public.admin_users FOR ALL USING (TRUE) WITH CHECK (TRUE);

-- Create storage policies for buckets
CREATE POLICY "Allow authenticated users to upload vendor documents" 
ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'vendor-documents');

CREATE POLICY "Allow authenticated users to view vendor documents" 
ON storage.objects FOR SELECT USING (bucket_id = 'vendor-documents');

CREATE POLICY "Allow authenticated users to upload product images" 
ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "Allow public access to product images" 
ON storage.objects FOR SELECT USING (bucket_id = 'product-images');

-- Create indexes for better performance
CREATE INDEX idx_vendors_email ON public.vendors(email);
CREATE INDEX idx_vendors_status ON public.vendors(status);
CREATE INDEX idx_products_vendor_id ON public.products(vendor_id);
CREATE INDEX idx_products_status ON public.products(status);
CREATE INDEX idx_orders_vendor_id ON public.orders(vendor_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_type, recipient_id);
CREATE INDEX idx_support_tickets_vendor_id ON public.support_tickets(vendor_id);
CREATE INDEX idx_analytics_vendor_id ON public.analytics(vendor_id);
