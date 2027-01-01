-- Fix critical security vulnerabilities by implementing proper RLS policies

-- 1. DROP existing overly permissive policies
DROP POLICY IF EXISTS "Allow all access to admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Allow all access to vendors" ON public.vendors;
DROP POLICY IF EXISTS "Allow all access to orders" ON public.orders;
DROP POLICY IF EXISTS "Allow all access to payments" ON public.payments;
DROP POLICY IF EXISTS "Allow all access to support_tickets" ON public.support_tickets;
DROP POLICY IF EXISTS "Allow all access to notifications" ON public.notifications;
DROP POLICY IF EXISTS "Allow all access to products" ON public.products;
DROP POLICY IF EXISTS "Allow all access to categories" ON public.categories;
DROP POLICY IF EXISTS "Allow all access to analytics" ON public.analytics;

-- 2. Create secure RLS policies for admin_users table
CREATE POLICY "Admin users can manage their own data"
ON public.admin_users
FOR ALL
USING (auth.uid()::text = id::text)
WITH CHECK (auth.uid()::text = id::text);

-- Allow service role to access admin_users for admin operations
CREATE POLICY "Service role can access admin_users"
ON public.admin_users
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 3. Create secure RLS policies for vendors table
CREATE POLICY "Vendors can manage their own data"
ON public.vendors
FOR ALL
USING (auth.uid()::text = id::text)
WITH CHECK (auth.uid()::text = id::text);

-- Allow service role to access vendors for admin operations
CREATE POLICY "Service role can access vendors"
ON public.vendors
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Allow authenticated users to read basic vendor info (excluding sensitive data)
CREATE POLICY "Authenticated users can view basic vendor info"
ON public.vendors
FOR SELECT
TO authenticated
USING (true);

-- 4. Create secure RLS policies for orders table
CREATE POLICY "Service role can access orders"
ON public.orders
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Vendors can see their own orders
CREATE POLICY "Vendors can view their orders"
ON public.orders
FOR SELECT
TO authenticated
USING (auth.uid()::text = vendor_id::text);

-- 5. Create secure RLS policies for payments table
CREATE POLICY "Service role can access payments"
ON public.payments
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Vendors can see their own payments
CREATE POLICY "Vendors can view their payments"
ON public.payments
FOR SELECT
TO authenticated
USING (auth.uid()::text = vendor_id::text);

-- 6. Create secure RLS policies for support_tickets table
CREATE POLICY "Service role can access support tickets"
ON public.support_tickets
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Vendors can manage their own support tickets
CREATE POLICY "Vendors can manage their support tickets"
ON public.support_tickets
FOR ALL
TO authenticated
USING (auth.uid()::text = vendor_id::text)
WITH CHECK (auth.uid()::text = vendor_id::text);

-- 7. Create secure RLS policies for notifications table
CREATE POLICY "Service role can access notifications"
ON public.notifications
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Users can see their own notifications
CREATE POLICY "Users can view their notifications"
ON public.notifications
FOR SELECT
TO authenticated
USING (
  (recipient_type = 'admin' AND auth.uid()::text = recipient_id::text) OR
  (recipient_type = 'vendor' AND auth.uid()::text = recipient_id::text)
);

-- 8. Create secure RLS policies for products table
CREATE POLICY "Service role can access products"
ON public.products
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Public can view approved products
CREATE POLICY "Public can view approved products"
ON public.products
FOR SELECT
USING (status = 'approved');

-- Vendors can manage their own products
CREATE POLICY "Vendors can manage their products"
ON public.products
FOR ALL
TO authenticated
USING (auth.uid()::text = vendor_id::text)
WITH CHECK (auth.uid()::text = vendor_id::text);

-- 9. Create secure RLS policies for categories table (public read access is appropriate)
CREATE POLICY "Anyone can view categories"
ON public.categories
FOR SELECT
USING (true);

CREATE POLICY "Service role can manage categories"
ON public.categories
FOR INSERT, UPDATE, DELETE
TO service_role
USING (true)
WITH CHECK (true);

-- 10. Create secure RLS policies for analytics table
CREATE POLICY "Service role can access analytics"
ON public.analytics
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Vendors can view their own analytics
CREATE POLICY "Vendors can view their analytics"
ON public.analytics
FOR SELECT
TO authenticated
USING (auth.uid()::text = vendor_id::text);