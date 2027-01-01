
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { VendorData } from '@/hooks/useSupabaseData';
import { UserType, AppState } from '@/types/app';

export const useAuth = () => {
  const [appState, setAppState] = useState<AppState>('selection');
  const [selectedUserType, setSelectedUserType] = useState<UserType | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<UserType | null>(null);
  const [currentVendor, setCurrentVendor] = useState<VendorData | null>(null);
  const { toast } = useToast();

  const handleUserTypeSelection = (userType: UserType) => {
    setSelectedUserType(userType);
    setAppState('login');
  };

  const handleVendorLogin = async (email: string, password: string, vendors: VendorData[], trackEvent: (vendorId: string, event: string) => Promise<void>) => {
    try {
      const vendor = vendors.find(v => v.email === email && v.password === password);
      if (vendor) {
        if (vendor.status === 'approved') {
          setCurrentVendor(vendor);
          setLoggedInUser('vendor');
          setAppState('dashboard');
          
          await trackEvent(vendor.id, 'vendor_login');
          
          toast({
            title: "Login Successful",
            description: `Welcome back, ${vendor.company_name}!`,
          });
        } else if (vendor.status === 'pending') {
          setCurrentVendor(vendor);
          setAppState('pending');
        } else {
          setCurrentVendor(vendor);
          setAppState('rejected');
        }
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid credentials or vendor not found.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error during vendor login:', error);
      toast({
        title: "Login Error",
        description: "An error occurred during login. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAdminLogin = async (email: string, password: string) => {
    try {
      const { data: adminUser, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .single();

      if (adminUser && !error) {
        setLoggedInUser('admin');
        setAppState('dashboard');
        toast({
          title: "Admin Login Successful",
          description: "Welcome to the admin dashboard!",
        });
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid admin credentials.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error during admin login:', error);
      toast({
        title: "Login Error",
        description: "An error occurred during login. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBack = () => {
    setAppState('selection');
    setSelectedUserType(null);
    setCurrentVendor(null);
  };

  const handleNewRegistration = () => {
    setAppState('registration');
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setCurrentVendor(null);
    setAppState('selection');
    setSelectedUserType(null);
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
  };

  return {
    appState,
    setAppState,
    selectedUserType,
    loggedInUser,
    currentVendor,
    setCurrentVendor,
    handleUserTypeSelection,
    handleVendorLogin,
    handleAdminLogin,
    handleBack,
    handleNewRegistration,
    handleLogout
  };
};
