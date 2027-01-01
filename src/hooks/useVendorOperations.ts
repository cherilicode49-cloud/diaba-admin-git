
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { VendorData } from '@/hooks/useSupabaseData';
import { ConvertedVendor, AppState } from '@/types/app';

export const useVendorOperations = () => {
  const [selectedVendorForDetails, setSelectedVendorForDetails] = useState<VendorData | null>(null);
  const { toast } = useToast();

  const handleVendorRegistration = async (
    data: any,
    createVendor: (vendorData: any) => Promise<VendorData>,
    createNotification: (data: any) => Promise<void>,
    setCurrentVendor: (vendor: VendorData | null) => void,
    setAppState: (state: AppState) => void,
    refetchData: () => void
  ) => {
    try {
      const newVendor = await createVendor({
        company_name: data.companyName,
        email: data.email,
        password: data.password,
        status: 'pending' as const,
        country: data.country,
        city: data.city,
        head_office_address: data.headOfficeAddress,
        business_type: data.businessType,
        legal_form: data.legalForm,
        incorporation_date: data.incorporationDate,
        total_employees: parseInt(data.totalEmployees) || 0,
        production_capacity: data.productionCapacity,
        operational_addresses: data.operationalAddresses || [],
        legal_representative_name: data.legalRepresentativeName,
        phone_number: data.phoneNumber,
        company_website: data.companyWebsite,
        social_media_profiles: data.socialMediaProfiles || {},
        bank_details: data.bankDetails || {},
        business_license_url: data.businessLicenseUrl,
        representative_id_url: data.representativeIdUrl,
      });

      await createNotification({
        recipient_type: 'admin',
        title: 'New Vendor Registration',
        message: `New vendor registration from ${data.companyName}`,
        type: 'info',
        is_read: false
      });

      setCurrentVendor(newVendor);
      setAppState('pending');

      toast({
        title: "Registration Submitted",
        description: "Your registration has been submitted for review. You will be notified once it's processed.",
      });
    } catch (error) {
      console.error('Error registering vendor:', error);
      toast({
        title: "Registration Failed",
        description: "There was an error submitting your registration. Please try again.",
        variant: "destructive",
      });
    }
  };

  const approveVendor = async (
    vendorId: string,
    vendors: VendorData[],
    updateVendorStatus: (id: string, status: 'pending' | 'approved' | 'rejected') => Promise<VendorData>,
    createNotification: (data: any) => Promise<void>
  ) => {
    try {
      const vendor = vendors.find(v => v.id === vendorId);
      if (!vendor) return;

      await updateVendorStatus(vendorId, 'approved');
      
      await createNotification({
        recipient_type: 'vendor',
        recipient_id: vendorId,
        title: 'Registration Approved',
        message: `Congratulations! Your vendor registration has been approved. You can now access your dashboard.`,
        type: 'success',
        is_read: false
      });

      toast({
        title: "Vendor Approved",
        description: `${vendor.company_name} has been approved successfully.`,
      });
    } catch (error) {
      console.error('Error approving vendor:', error);
      toast({
        title: "Error",
        description: "Failed to approve vendor.",
        variant: "destructive",
      });
    }
  };

  const rejectVendor = async (
    vendorId: string,
    vendors: VendorData[],
    updateVendorStatus: (id: string, status: 'pending' | 'approved' | 'rejected') => Promise<VendorData>,
    createNotification: (data: any) => Promise<void>
  ) => {
    try {
      const vendor = vendors.find(v => v.id === vendorId);
      if (!vendor) return;

      await updateVendorStatus(vendorId, 'rejected');
      
      await createNotification({
        recipient_type: 'vendor',
        recipient_id: vendorId,
        title: 'Registration Rejected',
        message: `Your vendor registration has been rejected. Please contact support for more information.`,
        type: 'error',
        is_read: false
      });

      toast({
        title: "Vendor Rejected",
        description: `${vendor.company_name} has been rejected.`,
      });
    } catch (error) {
      console.error('Error rejecting vendor:', error);
      toast({
        title: "Error",
        description: "Failed to reject vendor.",
        variant: "destructive",
      });
    }
  };

  const handleViewVendorDetails = (vendor: ConvertedVendor) => {
    console.log('Viewing vendor details:', vendor);
  };

  return {
    selectedVendorForDetails,
    setSelectedVendorForDetails,
    handleVendorRegistration,
    approveVendor,
    rejectVendor,
    handleViewVendorDetails
  };
};
