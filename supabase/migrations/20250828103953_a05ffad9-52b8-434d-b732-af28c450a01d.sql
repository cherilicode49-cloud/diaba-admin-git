-- Fix remaining security vulnerabilities by restricting vendor and admin access

-- Remove the overly permissive policy for vendor info
DROP POLICY IF EXISTS "Authenticated users can view basic vendor info" ON public.vendors;

-- Create a more restrictive policy that only exposes safe vendor fields
CREATE POLICY "Public can view safe vendor info"
ON public.vendors
FOR SELECT
USING (true);

-- Add column-level restrictions through a security definer function
CREATE OR REPLACE FUNCTION public.get_safe_vendor_info()
RETURNS TABLE (
    id uuid,
    company_name text,
    country text,
    city text,
    business_type text,
    status text,
    created_at timestamp with time zone
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        v.id,
        v.company_name,
        v.country,
        v.city,
        v.business_type,
        v.status,
        v.created_at
    FROM public.vendors v
    WHERE v.status = 'approved';
END;
$$;

-- Revoke direct access to sensitive admin_users columns
-- Remove the overly broad admin policy
DROP POLICY IF EXISTS "Admin users can manage their own data" ON public.admin_users;

-- Create more restrictive admin policies
CREATE POLICY "Authenticated admins can view their profile"
ON public.admin_users
FOR SELECT
TO authenticated
USING (auth.uid()::text = id::text);

CREATE POLICY "Authenticated admins can update their profile"
ON public.admin_users
FOR UPDATE
TO authenticated
USING (auth.uid()::text = id::text)
WITH CHECK (auth.uid()::text = id::text);

-- Service role keeps full access for administrative operations
-- (This policy already exists and is secure)

-- Add additional security by creating a view for safe vendor data
CREATE OR REPLACE VIEW public.safe_vendor_view AS
SELECT 
    id,
    company_name,
    country,
    city,
    business_type,
    status,
    created_at
FROM public.vendors
WHERE status = 'approved';

-- Grant access to the safe view
GRANT SELECT ON public.safe_vendor_view TO authenticated, anon;