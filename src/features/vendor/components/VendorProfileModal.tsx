// src/features/vendor/components/VendorProfileModal.tsx
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput, TextareaInput } from "@/components/form";
import { VendorProfileData } from "../types";
import { useVendorProfile } from "../hooks";
import { Loader2, Store, Building, Mail, Phone, MapPin, Globe } from "lucide-react";

interface VendorProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vendor: any;
}

export const VendorProfileModal: React.FC<VendorProfileModalProps> = ({
  open,
  onOpenChange,
  vendor,
}) => {
  const { updateProfile, isUpdatingProfile } = useVendorProfile(vendor?.id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VendorProfileData>({
    defaultValues: {
      company_name: "",
      vendor_name: "",
      business_type: "",
      legal_form: "",
      category_name: "",
      email: "",
      phone_number: "",
      website: "",
      country: "",
      city: "",
      office_address: "",
      total_employee: "",
      production_capacity: "",
    },
  });

  useEffect(() => {
    if (open && vendor) {
      reset({
        company_name: vendor?.company_name || "",
        vendor_name: vendor?.vendor_name || vendor?.name || "",
        business_type: vendor?.business_type || "",
        legal_form: vendor?.legal_form || "",
        category_name: vendor?.category_name || "",
        email: vendor?.email || "",
        phone_number: vendor?.phone_number || vendor?.phone || "",
        website: vendor?.website || "",
        country: vendor?.country || "",
        city: vendor?.city || "",
        office_address: vendor?.office_address || "",
        total_employee: vendor?.total_employee || "",
        production_capacity: vendor?.production_capacity || "",
      });
    }
  }, [open, vendor, reset]);

  const onSubmit = async (data: VendorProfileData) => {
    try {
      await updateProfile(data);
      onOpenChange(false);
    } catch {
      // Feedback handled by hook toast
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900">
                Store & Partner Profile
              </DialogTitle>
              <p className="text-xs text-slate-500">
                Manage your company contact information, business details, and billing address
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Company / Store Name" required error={errors.company_name?.message}>
              <TextInput
                placeholder="e.g. Diaba Global Trading SARL"
                error={Boolean(errors.company_name)}
                {...register("company_name", { required: "Company name is required" })}
              />
            </FormField>

            <FormField label="Contact Person / Representative" required error={errors.vendor_name?.message}>
              <TextInput
                placeholder="e.g. Amadou Diallo"
                error={Boolean(errors.vendor_name)}
                {...register("vendor_name", { required: "Contact name is required" })}
              />
            </FormField>

            <FormField label="Business Email" required error={errors.email?.message}>
              <TextInput
                type="email"
                placeholder="e.g. contact@merchant.com"
                error={Boolean(errors.email)}
                {...register("email", { required: "Email is required" })}
              />
            </FormField>

            <FormField label="Phone / WhatsApp Number" required error={errors.phone_number?.message}>
              <TextInput
                placeholder="e.g. +221 77 123 4567"
                error={Boolean(errors.phone_number)}
                {...register("phone_number", { required: "Phone number is required" })}
              />
            </FormField>

            <FormField label="Business Type">
              <TextInput
                placeholder="e.g. Manufacturer, Wholesaler, Distributor"
                {...register("business_type")}
              />
            </FormField>

            <FormField label="Website">
              <TextInput
                placeholder="e.g. https://www.merchant.com"
                {...register("website")}
              />
            </FormField>

            <FormField label="Country">
              <TextInput
                placeholder="e.g. Senegal"
                {...register("country")}
              />
            </FormField>

            <FormField label="City">
              <TextInput
                placeholder="e.g. Dakar"
                {...register("city")}
              />
            </FormField>

            <FormField label="Total Employees">
              <TextInput
                placeholder="e.g. 50"
                {...register("total_employee")}
              />
            </FormField>

            <FormField label="Production Capacity">
              <TextInput
                placeholder="e.g. 10 000 units / month"
                {...register("production_capacity")}
              />
            </FormField>
          </div>

          <FormField label="Headquarters / Office Address">
            <TextareaInput
              placeholder="e.g. 12 Rue Carnot, Dakar Plateau, Senegal"
              rows={2}
              {...register("office_address")}
            />
          </FormField>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isUpdatingProfile}
              className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
            >
              {isUpdatingProfile ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <span>Save Profile Changes</span>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VendorProfileModal;
