import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Tables } from '@/integrations/supabase/types';

export interface VendorData {
  id: string;
  company_name: string;
  email: string;
  password: string;
  status: 'pending' | 'approved' | 'rejected';
  country?: string;
  city?: string;
  head_office_address?: string;
  business_type?: string;
  legal_form?: string;
  incorporation_date?: string;
  total_employees?: number;
  production_capacity?: string;
  operational_addresses?: any[];
  legal_representative_name?: string;
  phone_number?: string;
  company_website?: string;
  social_media_profiles?: any;
  bank_details?: any;
  business_license_url?: string;
  representative_id_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductData {
  id: string;
  is_inquiry?: boolean | string;
  vendor_id: string;
  product_name: string;
  product_code: string;
  category: string;
  sub_category?: string;
  description?: string;
  unit_of_measure: string;
  product_images?: string[];
  material?: string;
  dimensions?: any;
  weight?: number;
  color?: string;
  min_order_quantity: number;
  max_order_quantity?: number;
  min_stock_level: number;
  max_stock_level?: number;
  current_stock: number;
  cost_per_unit: number;
  standard_price: number;
  bulk_pricing_tiers?: any[];
  currency: string;
  warehouse_location?: string;
  status: 'pending' | 'approved' | 'rejected';
  views_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface OrderData {
  id: string;
  product_id: string;
  vendor_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  shipping_address: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NotificationData {
  id: string;
  recipient_type: 'admin' | 'vendor';
  recipient_id?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  is_read: boolean;
  created_at?: string;
}

export interface SupportTicketData {
  id: string;
  vendor_id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  admin_response?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CategoryData {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at?: string;
}

// Helper functions to convert Supabase data to our interfaces
const convertToVendorData = (vendor: Tables<'vendors'>): VendorData => ({
  id: vendor.id,
  company_name: vendor.company_name,
  email: vendor.email,
  password: vendor.password,
  status: vendor.status as 'pending' | 'approved' | 'rejected',
  country: vendor.country,
  city: vendor.city,
  head_office_address: vendor.head_office_address,
  business_type: vendor.business_type,
  legal_form: vendor.legal_form,
  incorporation_date: vendor.incorporation_date,
  total_employees: vendor.total_employees,
  production_capacity: vendor.production_capacity,
  operational_addresses: vendor.operational_addresses as any[],
  legal_representative_name: vendor.legal_representative_name,
  phone_number: vendor.phone_number,
  company_website: vendor.company_website,
  social_media_profiles: vendor.social_media_profiles,
  bank_details: vendor.bank_details,
  business_license_url: vendor.business_license_url,
  representative_id_url: vendor.representative_id_url,
  created_at: vendor.created_at,
  updated_at: vendor.updated_at,
});

const convertToProductData = (product: Tables<'products'>): ProductData => ({
  id: product.id,
  vendor_id: product.vendor_id,
  product_name: product.product_name,
  product_code: product.product_code,
  category: product.category,
  sub_category: product.sub_category,
  description: product.description,
  unit_of_measure: product.unit_of_measure,
  product_images: (product.product_images as string[]) || [],
  material: product.material,
  dimensions: product.dimensions,
  weight: product.weight ? Number(product.weight) : undefined,
  color: product.color,
  min_order_quantity: product.min_order_quantity,
  max_order_quantity: product.max_order_quantity,
  min_stock_level: product.min_stock_level,
  max_stock_level: product.max_stock_level,
  current_stock: product.current_stock || 0,
  cost_per_unit: Number(product.cost_per_unit),
  standard_price: Number(product.standard_price),
  bulk_pricing_tiers: (product.bulk_pricing_tiers as any[]) || [],
  currency: product.currency,
  warehouse_location: product.warehouse_location,
  status: product.status as 'pending' | 'approved' | 'rejected',
  views_count: product.views_count || 0,
  created_at: product.created_at,
  updated_at: product.updated_at,
});

const convertToOrderData = (order: Tables<'orders'>): OrderData => ({
  id: order.id,
  product_id: order.product_id,
  vendor_id: order.vendor_id,
  customer_name: order.customer_name,
  customer_email: order.customer_email,
  customer_phone: order.customer_phone,
  quantity: order.quantity,
  unit_price: Number(order.unit_price),
  total_amount: Number(order.total_amount),
  status: order.status as 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled',
  shipping_address: order.shipping_address,
  notes: order.notes,
  created_at: order.created_at,
  updated_at: order.updated_at,
});

const convertToNotificationData = (notification: Tables<'notifications'>): NotificationData => ({
  id: notification.id,
  recipient_type: notification.recipient_type as 'admin' | 'vendor',
  recipient_id: notification.recipient_id,
  title: notification.title,
  message: notification.message,
  type: notification.type as 'info' | 'success' | 'warning' | 'error',
  is_read: notification.is_read || false,
  created_at: notification.created_at,
});

const convertToSupportTicketData = (ticket: Tables<'support_tickets'>): SupportTicketData => ({
  id: ticket.id,
  vendor_id: ticket.vendor_id,
  subject: ticket.subject,
  message: ticket.message,
  status: ticket.status as 'open' | 'in_progress' | 'resolved' | 'closed',
  priority: ticket.priority as 'low' | 'medium' | 'high',
  admin_response: ticket.admin_response,
  created_at: ticket.created_at,
  updated_at: ticket.updated_at,
});

const convertToCategoryData = (category: Tables<'categories'>): CategoryData => ({
  id: category.id,
  name: category.name,
  description: category.description,
  is_active: category.is_active || false,
  created_at: category.created_at,
});

export const useSupabaseData = () => {
  const [vendors, setVendors] = useState<VendorData[]>([]);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicketData[]>([]);
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Fetch all data from Supabase with proper error handling for RLS
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch vendors (admin access)
      try {
        const { data: vendorsData, error: vendorsError } = await supabase
          .from('vendors')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (vendorsError) {
          console.warn('Vendors access restricted:', vendorsError.message);
          setVendors([]);
        } else {
          setVendors((vendorsData || []).map(convertToVendorData));
        }
      } catch (error) {
        console.warn('Error fetching vendors:', error);
        setVendors([]);
      }

      // Fetch products (public approved products only)
      try {
        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (productsError) {
          console.warn('Products access restricted:', productsError.message);
          setProducts([]);
        } else {
          setProducts((productsData || []).map(convertToProductData));
        }
      } catch (error) {
        console.warn('Error fetching products:', error);
        setProducts([]);
      }

      // Fetch orders (admin access)
      try {
        const { data: ordersData, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (ordersError) {
          console.warn('Orders access restricted:', ordersError.message);
          setOrders([]);
        } else {
          setOrders((ordersData || []).map(convertToOrderData));
        }
      } catch (error) {
        console.warn('Error fetching orders:', error);
        setOrders([]);
      }

      // Fetch notifications (user-specific access)
      try {
        const { data: notificationsData, error: notificationsError } = await supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (notificationsError) {
          console.warn('Notifications access restricted:', notificationsError.message);
          setNotifications([]);
        } else {
          setNotifications((notificationsData || []).map(convertToNotificationData));
        }
      } catch (error) {
        console.warn('Error fetching notifications:', error);
        setNotifications([]);
      }

      // Fetch support tickets (user-specific access)
      try {
        const { data: ticketsData, error: ticketsError } = await supabase
          .from('support_tickets')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (ticketsError) {
          console.warn('Support tickets access restricted:', ticketsError.message);
          setSupportTickets([]);
        } else {
          setSupportTickets((ticketsData || []).map(convertToSupportTicketData));
        }
      } catch (error) {
        console.warn('Error fetching support tickets:', error);
        setSupportTickets([]);
      }

      // Fetch categories (public access allowed)
      try {
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('categories')
          .select('*')
          .order('name');
        
        if (categoriesError) throw categoriesError;
        setCategories((categoriesData || []).map(convertToCategoryData));
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories([]);
      }

    } catch (error) {
      console.error('Error in fetchData:', error);
      toast({
        title: "Security Notice",
        description: "Some data access is now restricted for security. Please implement authentication for full access.",
        variant: "default",
      });
    } finally {
      setLoading(false);
    }
  };

  // Vendor operations
  const createVendor = async (vendorData: Omit<VendorData, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('vendors')
        .insert([{
          company_name: vendorData.company_name,
          email: vendorData.email,
          password: vendorData.password,
          status: vendorData.status,
          country: vendorData.country || '',
          city: vendorData.city || '',
          head_office_address: vendorData.head_office_address || '',
          business_type: vendorData.business_type || 'Manufacturer',
          legal_form: vendorData.legal_form || 'LLC',
          incorporation_date: vendorData.incorporation_date || '',
          total_employees: vendorData.total_employees || 0,
          production_capacity: vendorData.production_capacity,
          operational_addresses: vendorData.operational_addresses || [],
          legal_representative_name: vendorData.legal_representative_name,
          phone_number: vendorData.phone_number,
          company_website: vendorData.company_website,
          social_media_profiles: vendorData.social_media_profiles || {},
          bank_details: vendorData.bank_details || {},
          business_license_url: vendorData.business_license_url,
          representative_id_url: vendorData.representative_id_url,
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      const newVendor = convertToVendorData(data);
      setVendors(prev => [newVendor, ...prev]);
      return newVendor;
    } catch (error) {
      console.error('Error creating vendor:', error);
      throw error;
    }
  };

  const updateVendorStatus = async (vendorId: string, status: 'pending' | 'approved' | 'rejected') => {
    try {
      const { data, error } = await supabase
        .from('vendors')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', vendorId)
        .select()
        .single();
      
      if (error) throw error;
      
      const updatedVendor = convertToVendorData(data);
      setVendors(prev => prev.map(v => v.id === vendorId ? updatedVendor : v));
      return updatedVendor;
    } catch (error) {
      console.error('Error updating vendor status:', error);
      throw error;
    }
  };

  // Product operations
  const createProduct = async (productData: Omit<ProductData, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([{
          vendor_id: productData.vendor_id,
          product_name: productData.product_name,
          product_code: productData.product_code,
          category: productData.category,
          sub_category: productData.sub_category,
          description: productData.description,
          unit_of_measure: productData.unit_of_measure,
          product_images: productData.product_images || [],
          material: productData.material,
          dimensions: productData.dimensions || {},
          weight: productData.weight,
          color: productData.color,
          min_order_quantity: productData.min_order_quantity,
          max_order_quantity: productData.max_order_quantity,
          min_stock_level: productData.min_stock_level,
          max_stock_level: productData.max_stock_level,
          current_stock: productData.current_stock,
          cost_per_unit: productData.cost_per_unit,
          standard_price: productData.standard_price,
          bulk_pricing_tiers: productData.bulk_pricing_tiers || [],
          currency: productData.currency,
          warehouse_location: productData.warehouse_location,
          status: productData.status,
          views_count: productData.views_count,
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      const newProduct = convertToProductData(data);
      setProducts(prev => [newProduct, ...prev]);
      return newProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  };

  const updateProductData = async (productId: string, productData: Partial<ProductData>) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update({
          product_name: productData.product_name,
          product_code: productData.product_code,
          category: productData.category,
          sub_category: productData.sub_category,
          description: productData.description,
          unit_of_measure: productData.unit_of_measure,
          product_images: productData.product_images || [],
          material: productData.material,
          dimensions: productData.dimensions || {},
          weight: productData.weight,
          color: productData.color,
          min_order_quantity: productData.min_order_quantity,
          max_order_quantity: productData.max_order_quantity,
          min_stock_level: productData.min_stock_level,
          max_stock_level: productData.max_stock_level,
          current_stock: productData.current_stock,
          cost_per_unit: productData.cost_per_unit,
          standard_price: productData.standard_price,
          bulk_pricing_tiers: productData.bulk_pricing_tiers || [],
          currency: productData.currency,
          warehouse_location: productData.warehouse_location,
          status: productData.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', productId)
        .select()
        .single();
      
      if (error) throw error;
      
      const updatedProduct = convertToProductData(data);
      setProducts(prev => prev.map(p => p.id === productId ? updatedProduct : p));
      return updatedProduct;
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  };

  // Order operations
  const createOrder = async (orderData: Omit<OrderData, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          product_id: orderData.product_id,
          vendor_id: orderData.vendor_id,
          customer_name: orderData.customer_name,
          customer_email: orderData.customer_email,
          customer_phone: orderData.customer_phone,
          quantity: orderData.quantity,
          unit_price: orderData.unit_price,
          total_amount: orderData.total_amount,
          status: orderData.status,
          shipping_address: orderData.shipping_address,
          notes: orderData.notes,
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      const newOrder = convertToOrderData(data);
      setOrders(prev => [newOrder, ...prev]);
      return newOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  };

  // Notification operations
  const createNotification = async (notificationData: Omit<NotificationData, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert([{
          recipient_type: notificationData.recipient_type,
          recipient_id: notificationData.recipient_id,
          title: notificationData.title,
          message: notificationData.message,
          type: notificationData.type,
          is_read: notificationData.is_read,
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      const newNotification = convertToNotificationData(data);
      setNotifications(prev => [newNotification, ...prev]);
      return newNotification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  };

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .select()
        .single();
      
      if (error) throw error;
      
      const updatedNotification = convertToNotificationData(data);
      setNotifications(prev => prev.map(n => n.id === notificationId ? updatedNotification : n));
      return updatedNotification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  };

  // Support ticket operations
  const createSupportTicket = async (ticketData: Omit<SupportTicketData, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert([{
          vendor_id: ticketData.vendor_id,
          subject: ticketData.subject,
          message: ticketData.message,
          status: ticketData.status,
          priority: ticketData.priority,
          admin_response: ticketData.admin_response,
        }])
        .select()
        .single();
      
      if (error) throw error;
      
      const newTicket = convertToSupportTicketData(data);
      setSupportTickets(prev => [newTicket, ...prev]);
      return newTicket;
    } catch (error) {
      console.error('Error creating support ticket:', error);
      throw error;
    }
  };

  const updateSupportTicketStatus = async (ticketId: string, status: 'open' | 'in_progress' | 'resolved' | 'closed') => {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', ticketId)
        .select()
        .single();
      
      if (error) throw error;
      
      const updatedTicket = convertToSupportTicketData(data);
      setSupportTickets(prev => prev.map(t => t.id === ticketId ? updatedTicket : t));
      return updatedTicket;
    } catch (error) {
      console.error('Error updating support ticket status:', error);
      throw error;
    }
  };

  // Analytics operations
  const trackEvent = async (vendorId: string, eventType: string, productId?: string, eventData?: any) => {
    try {
      const { error } = await supabase
        .from('analytics')
        .insert([{
          vendor_id: vendorId,
          product_id: productId,
          event_type: eventType,
          event_data: eventData || {}
        }]);
      
      if (error) throw error;
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    vendors,
    products,
    orders,
    notifications,
    supportTickets,
    categories,
    loading,
    createVendor,
    updateVendorStatus,
    createProduct,
    updateProductData,
    createOrder,
    createNotification,
    markNotificationAsRead,
    createSupportTicket,
    updateSupportTicketStatus,
    trackEvent,
    refetchData: fetchData
  };
};
