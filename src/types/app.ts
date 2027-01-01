
export type UserType = 'admin' | 'vendor';
export type AppState = 'selection' | 'login' | 'registration' | 'dashboard' | 'pending' | 'rejected';

export interface ConvertedVendor {
  id: string;
  company_name: string;
  email: string;
  password: string;
  status: 'pending' | 'rejected' | 'approved';
  registrationData: {
    companyName: string;
    businessType: string;
    legalForm: string;
    country: string;
    city: string;
    headOfficeAddress: string;
    incorporationDate: string;
    totalEmployees: number;
    productionCapacity: string;
    operationalAddresses: any[];
  };
}

export interface ConvertedTransaction {
  id: string;
  vendorId: string;
  vendorName: string;
  amount: number;
  status: 'pending' | 'completed' | 'disputed';
  date: string;
  type: 'sale';
}

export interface ConvertedSupportTicket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  type: 'vendor';
  createdBy: string;
  createdAt: string;
}

export interface ConvertedCategory {
  id: string;
  name: string;
  description: string;
  productCount: number;
}
