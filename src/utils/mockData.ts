import { ConvertedVendor } from '@/types/app';
import { ProductData } from '@/hooks/useSupabaseData';

export const mockVendors: ConvertedVendor[] = [
  {
    id: '1',
    companyName: 'Beijing Tech Co.',
    email: 'info@beijingtech.com',
    password: 'mock_password',
    status: 'approved',
    registrationData: {
      companyName: 'Beijing Tech Co.',
      businessType: 'Manufacturer',
      legalForm: 'LLC',
      country: 'China',
      city: 'Beijing',
      headOfficeAddress: '123 Tech Street, Beijing',
      incorporationDate: '2020-01-15',
      totalEmployees: 150,
      productionCapacity: '10000 units/month',
      operationalAddresses: []
    }
  },
  {
    id: '2',
    companyName: 'Shanghai Audio Ltd.',
    email: 'contact@shanghaiAudio.com',
    password: 'mock_password',
    status: 'pending',
    registrationData: {
      companyName: 'Shanghai Audio Ltd.',
      businessType: 'Manufacturer',
      legalForm: 'Ltd',
      country: 'China',
      city: 'Shanghai',
      headOfficeAddress: '456 Audio Ave, Shanghai',
      incorporationDate: '2021-03-20',
      totalEmployees: 75,
      productionCapacity: '5000 units/month',
      operationalAddresses: []
    }
  },
  {
    id: '3',
    companyName: 'Guangzhou Wearables',
    email: 'hello@gzwearables.com',
    password: 'mock_password',
    status: 'rejected',
    registrationData: {
      companyName: 'Guangzhou Wearables',
      businessType: 'Distributor',
      legalForm: 'Corporation',
      country: 'China',
      city: 'Guangzhou',
      headOfficeAddress: '789 Wearable Way, Guangzhou',
      incorporationDate: '2019-07-10',
      totalEmployees: 45,
      productionCapacity: '2000 units/month',
      operationalAddresses: []
    }
  }
];

export const mockProducts: ProductData[] = [
  {
    id: '1',
    product_name: 'Premium Laptop',
    product_code: 'LAP-001',
    vendor_id: 'Beijing Tech Co.',
    category: 'Electronics',
    sub_category: 'Computers',
    standard_price: 1299.99,
    cost_per_unit: 1000.00,
    current_stock: 50,
    unit_of_measure: 'pcs',
    status: 'approved',
    views_count: 234,
    min_order_quantity: 1,
    min_stock_level: 10,
    currency: 'USD',
    description: 'High-performance laptop',
    material: 'Aluminum',
    color: 'Silver',
    weight: 2.5,
    dimensions: { length: 35, width: 24, height: 2 },
    product_images: [],
    bulk_pricing_tiers: [],
    max_order_quantity: 100,
    max_stock_level: 200,
    warehouse_location: 'Warehouse A',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    product_name: 'Wireless Headphones',
    product_code: 'HEAD-002',
    vendor_id: 'Shanghai Audio Ltd.',
    category: 'Electronics',
    sub_category: 'Audio',
    standard_price: 199.99,
    cost_per_unit: 150.00,
    current_stock: 120,
    unit_of_measure: 'pcs',
    status: 'pending',
    views_count: 145,
    min_order_quantity: 1,
    min_stock_level: 20,
    currency: 'USD',
    description: 'High-quality wireless headphones',
    material: 'Plastic',
    color: 'Black',
    weight: 0.3,
    dimensions: { length: 20, width: 18, height: 8 },
    product_images: [],
    bulk_pricing_tiers: [],
    max_order_quantity: 50,
    max_stock_level: 300,
    warehouse_location: 'Warehouse B',
    created_at: '2024-01-02T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z'
  },
  {
    id: '3',
    product_name: 'Smart Watch',
    product_code: 'WATCH-003',
    vendor_id: 'Guangzhou Wearables',
    category: 'Electronics',
    sub_category: 'Wearables',
    standard_price: 299.99,
    cost_per_unit: 200.00,
    current_stock: 80,
    unit_of_measure: 'pcs',
    status: 'approved',
    views_count: 189,
    min_order_quantity: 1,
    min_stock_level: 15,
    currency: 'USD',
    description: 'Advanced smart watch',
    material: 'Stainless Steel',
    color: 'Silver',
    weight: 0.1,
    dimensions: { length: 4, width: 4, height: 1 },
    product_images: [],
    bulk_pricing_tiers: [],
    max_order_quantity: 25,
    max_stock_level: 150,
    warehouse_location: 'Warehouse C',
    created_at: '2024-01-03T00:00:00Z',
    updated_at: '2024-01-03T00:00:00Z'
  }
];

export const mockOrders = [
  {
    id: '1',
    orderNumber: 'ORD-1001',
    customer: 'Alice Johnson',
    product: 'Premium Laptop',
    amount: 1299.99,
    status: 'processing' as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
    quantity: 1,
    date: '2024-01-15',
  },
  {
    id: '2',
    orderNumber: 'ORD-1002',
    customer: 'Bob Smith',
    product: 'Wireless Headphones',
    amount: 199.99,
    status: 'shipped' as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
    quantity: 2,
    date: '2024-01-14',
  },
  {
    id: '3',
    orderNumber: 'ORD-1003',
    customer: 'Charlie Brown',
    product: 'Smart Watch',
    amount: 299.99,
    status: 'delivered' as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
    quantity: 1,
    date: '2024-01-13',
  },
  {
    id: '4',
    orderNumber: 'ORD-1004',
    customer: 'Diana Wilson',
    product: 'Premium Laptop',
    amount: 1299.99,
    status: 'pending' as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
    quantity: 1,
    date: '2024-01-12',
  },
  {
    id: '5',
    orderNumber: 'ORD-1005',
    customer: 'Eve Davis',
    product: 'Wireless Headphones',
    amount: 199.99,
    status: 'cancelled' as 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
    quantity: 1,
    date: '2024-01-11',
  },
];

export const mockPayments = [
  {
    id: '1',
    transactionId: 'TXN-001',
    vendorName: 'Beijing Tech Co.',
    vendorId: '1',
    orderId: '1',
    amount: 2500,
    status: 'completed' as const,
    date: '2024-01-15',
    method: 'Bank Transfer',
    type: 'payout' as const,
    orderDetails: {
      customerAmount: 3000,
      shippingCost: 500,
      vendorAmount: 2500,
    }
  },
  {
    id: '2',
    transactionId: 'TXN-002',
    vendorName: 'Shanghai Audio Ltd.',
    vendorId: '2',
    orderId: '2',
    amount: 1800,
    status: 'pending' as const,
    date: '2024-01-14',
    method: 'PayPal',
    type: 'payout' as const,
    orderDetails: {
      customerAmount: 2200,
      shippingCost: 400,
      vendorAmount: 1800,
    }
  },
  {
    id: '3',
    transactionId: 'TXN-003',
    vendorName: 'Guangzhou Wearables',
    vendorId: '3',
    orderId: '3',
    amount: 3200,
    status: 'disputed' as const,
    date: '2024-01-13',
    method: 'Credit Card',
    type: 'dispute' as const,
    orderDetails: {
      customerAmount: 3800,
      shippingCost: 600,
      vendorAmount: 3200,
    }
  },
  {
    id: '4',
    transactionId: 'TXN-004',
    vendorName: 'Beijing Tech Co.',
    vendorId: '1',
    orderId: '4',
    amount: 950,
    status: 'failed' as const,
    date: '2024-01-12',
    method: 'Bank Transfer',
    type: 'payout' as const,
    orderDetails: {
      customerAmount: 1200,
      shippingCost: 250,
      vendorAmount: 950,
    }
  },
  {
    id: '5',
    transactionId: 'TXN-005',
    vendorName: 'Shanghai Audio Ltd.',
    vendorId: '2',
    orderId: '5',
    amount: 1450,
    status: 'completed' as const,
    date: '2024-01-16',
    method: 'Bank Transfer',
    type: 'payout' as const,
    orderDetails: {
      customerAmount: 1750,
      shippingCost: 300,
      vendorAmount: 1450,
    }
  },
  {
    id: '6',
    transactionId: 'TXN-006',
    vendorName: 'Guangzhou Wearables',
    vendorId: '3',
    orderId: '6',
    amount: 2100,
    status: 'pending' as const,
    date: '2024-01-17',
    method: 'PayPal',
    type: 'payout' as const,
    orderDetails: {
      customerAmount: 2500,
      shippingCost: 400,
      vendorAmount: 2100,
    }
  }
];

export const mockSupportTickets = [
  {
    id: '1',
    ticketId: 'TKT-2024-001',
    vendorName: 'Beijing Tech Co.',
    subject: 'Product Approval Delay',
    status: 'open' as const,
    priority: 'high' as const,
    createdAt: '2024-01-15',
    description: 'My product submission "Premium Laptop" has been pending approval for over a week. The product meets all the required specifications and I have provided all necessary documentation. Please review and approve as soon as possible as we have customers waiting for this product to be available on the platform.'
  },
  {
    id: '2',
    ticketId: 'TKT-2024-002',
    vendorName: 'Shanghai Audio Ltd.',
    subject: 'Payment Not Received',
    status: 'in_progress' as const,
    priority: 'medium' as const,
    createdAt: '2024-01-14',
    description: 'Payment for order ORD-2024-002 worth $999.95 has not been received yet. The order was completed and delivered on January 12th, but the payment status still shows as pending. Our bank account details are correct and verified. Please investigate this payment issue urgently.'
  },
  {
    id: '3',
    ticketId: 'TKT-2024-003',
    vendorName: 'Guangzhou Wearables',
    subject: 'Account Registration Issue',
    status: 'resolved' as const,
    priority: 'low' as const,
    createdAt: '2024-01-13',
    description: 'Had trouble completing the registration process due to document upload failures. The system kept rejecting our business license document even though it was in the correct format (PDF under 5MB). After multiple attempts, was able to successfully complete registration with assistance from support team.'
  },
  {
    id: '4',
    ticketId: 'TKT-2024-004',
    vendorName: 'Beijing Tech Co.',
    subject: 'Inventory Sync Issues',
    status: 'open' as const,
    priority: 'medium' as const,
    createdAt: '2024-01-16',
    description: 'Experiencing synchronization issues with inventory levels. When we update stock quantities in our system, the changes are not reflecting on the platform immediately. This is causing overselling issues as customers can purchase products that are out of stock.'
  }
];
