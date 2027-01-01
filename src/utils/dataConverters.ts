
import { VendorData } from '@/hooks/useSupabaseData';
import { ConvertedVendor, ConvertedTransaction, ConvertedSupportTicket, ConvertedCategory } from '@/types/app';

export const convertVendorsData = (vendors: VendorData[]): ConvertedVendor[] => {
  return vendors.map(vendor => ({
    id: vendor.id,
    companyName: vendor.company_name,
    email: vendor.email,
    password: vendor.password,
    status: vendor.status,
    registrationData: {
      companyName: vendor.company_name,
      businessType: vendor.business_type,
      legalForm: vendor.legal_form,
      country: vendor.country,
      city: vendor.city,
      headOfficeAddress: vendor.head_office_address,
      incorporationDate: vendor.incorporation_date,
      totalEmployees: vendor.total_employees || 0,
      productionCapacity: vendor.production_capacity,
      operationalAddresses: vendor.operational_addresses
    }
  }));
};

export const convertTransactionsData = (orders: any[], vendors: VendorData[]): ConvertedTransaction[] => {
  return orders.map(order => ({
    id: order.id,
    vendorId: order.vendor_id,
    vendorName: vendors.find(v => v.id === order.vendor_id)?.company_name || 'Unknown',
    amount: order.total_amount,
    status: order.status as 'pending' | 'completed' | 'disputed',
    date: order.created_at ? new Date(order.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    type: 'sale' as const
  }));
};

export const convertSupportTicketsData = (supportTickets: any[], vendors: VendorData[]): ConvertedSupportTicket[] => {
  return supportTickets.map(ticket => ({
    id: ticket.id,
    title: ticket.subject,
    description: ticket.message,
    status: ticket.status,
    priority: ticket.priority,
    type: 'vendor' as const,
    createdBy: vendors.find(v => v.id === ticket.vendor_id)?.email || 'Unknown',
    createdAt: ticket.created_at ? new Date(ticket.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
  }));
};

export const convertCategoriesData = (categories: any[], products: any[]): ConvertedCategory[] => {
  return categories.map(cat => ({
    id: cat.id,
    name: cat.name,
    description: cat.description || '',
    productCount: products.filter(p => p.category === cat.name).length
  }));
};

// New conversion functions for AdminDashboard interfaces
export const convertCategoriesForAdmin = (categories: any[], products: any[]) => {
  return categories.map(cat => ({
    id: cat.id,
    name: cat.name,
    description: cat.description || '',
    type: (cat.parent_id ? 'subcategory' : 'category') as 'category' | 'subcategory' | 'supersubcategory',
    parentId: cat.parent_id,
    parentName: cat.parent_id ? categories.find(p => p.id === cat.parent_id)?.name : undefined,
    productCount: products.filter(p => p.category === cat.name).length
  }));
};

export const convertTransactionsForAdmin = (orders: any[], vendors: VendorData[]) => {
  return orders.map(order => ({
    id: order.id,
    transactionId: `TXN-${order.id.slice(0, 8)}`,
    vendorName: vendors.find(v => v.id === order.vendor_id)?.company_name || 'Unknown',
    amount: order.total_amount,
    status: order.status as 'pending' | 'completed' | 'disputed',
    date: order.created_at ? new Date(order.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    method: 'Bank Transfer',
    category: 'Electronics'
  }));
};

export const convertSupportTicketsForAdmin = (supportTickets: any[], vendors: VendorData[]) => {
  return supportTickets.map(ticket => ({
    id: ticket.id,
    ticketId: `TKT-${ticket.id.slice(0, 8)}`,
    vendorName: vendors.find(v => v.id === ticket.vendor_id)?.company_name || 'Unknown',
    subject: ticket.subject,
    status: ticket.status as 'open' | 'in_progress' | 'resolved' | 'closed',
    priority: ticket.priority as 'low' | 'medium' | 'high',
    createdAt: ticket.created_at ? new Date(ticket.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    description: ticket.message
  }));
};
