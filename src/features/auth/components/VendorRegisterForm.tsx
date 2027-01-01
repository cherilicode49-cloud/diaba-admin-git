import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Briefcase,
  MapPin,
  Lock,
  Plus,
  Trash2,
  ArrowLeft,
  Globe2,
  Sparkles,
} from "lucide-react";
import {
  FormField,
  TextInput,
  SelectInput,
  TextareaInput,
  PhoneInputField,
  DatePickerInput,
  FormButton,
  zodResolver,
} from "@/components/form";
import {
  vendorRegisterSchema,
  VendorRegisterFormData,
} from "../schemas/auth.schema";
import { useVendorRegistration } from "../hooks/useVendorRegistration";

export interface VendorRegisterFormProps {
  onBack?: () => void;
  onSuccess?: () => void;
  loading?: boolean;
}

interface OperationalAddress {
  location_type: string;
  description: string;
  office_address: string;
}

export const VendorRegisterForm: React.FC<
  VendorRegisterFormProps & { hideHeader?: boolean }
> = ({
  onBack,
  onSuccess,
  loading: externalLoading,
  hideHeader = false,
}) => {
  const navigate = useNavigate();
  const { registerVendor, loading: internalLoading } = useVendorRegistration();
  const loading = externalLoading ?? internalLoading;

  // React Hook Form with live validation onChange
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VendorRegisterFormData>({
    mode: "onChange",
    resolver: zodResolver(vendorRegisterSchema),
    defaultValues: {
      company_name: "",
      business_type: "Manufacturer",
      legal_form: "LLC",
      country: "",
      city: "",
      office_address: "",
      company_start_date: "",
      total_employee: "",
      production_capacity: "",
      vendor_name: "",
      phone_number: "",
      companyWebsite: "",
      email: "",
    },
  });

  // Dynamic Operational Locations State
  const [operationalAddresses, setOperationalAddresses] = useState<
    OperationalAddress[]
  >([]);

  const addLocation = () => {
    setOperationalAddresses((prev) => [
      ...prev,
      { location_type: "warehouse", description: "", office_address: "" },
    ]);
  };

  const removeLocation = (index: number) => {
    setOperationalAddresses((prev) => prev.filter((_, i) => i !== index));
  };

  const updateLocation = (
    index: number,
    field: keyof OperationalAddress,
    value: string
  ) => {
    setOperationalAddresses((prev) =>
      prev.map((loc, i) => (i === index ? { ...loc, [field]: value } : loc))
    );
  };

  const onSubmit = async (data: VendorRegisterFormData) => {
    const formData = new FormData();

    // Append validated fields
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    // Append operational addresses as JSON
    formData.append("address", JSON.stringify(operationalAddresses));

    const res = await registerVendor(formData);
    if (res?.success) {
      if (onSuccess) {
        onSuccess();
      } else {
        setTimeout(() => {
          navigate("/login/vendor", { replace: true });
        }, 1200);
      }
    }
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/login/vendor");
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] font-['Plus_Jakarta_Sans',sans-serif] text-gray-900 pb-16">
      {/* Top Navigation Bar */}
      {!hideHeader && (
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="p-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <img
              src="/lovable-uploads/a67095dd-68cd-4db7-b0d5-a6aa72976077.png"
              alt="DIABA Logo"
              className="h-8 object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline">
              Already have an account?
            </span>
            <button
              type="button"
              onClick={() => navigate("/login/vendor")}
              className="text-xs sm:text-sm font-semibold text-[#1E2B8F] hover:bg-blue-50 px-3.5 py-1.5 rounded-xl border border-blue-200 transition-all cursor-pointer"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>
      )}

      {/* Main Content Form Container */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-8 pt-8">
        {/* Hero Title Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF0FC] text-[#1E2B8F] text-xs font-semibold mb-3 border border-[#D0DCF7]">
            <Globe2 className="w-3.5 h-3.5" />
            <span>DIABA Vendor Network</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B8F] tracking-tight">
            Vendor Registration
          </h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1 max-w-xl mx-auto font-normal">
            Register your company to partner with DIABA, list products, and connect with global buyers.
          </p>
        </div>

        {/* The Registration Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Card 1: Company Information */}
          <div className="bg-white rounded-2xl border border-gray-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-[#EBF0FC] text-[#1E2B8F] flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  Company Information
                </h2>
                <p className="text-xs text-gray-500">
                  Legal incorporation and registered business profile
                </p>
              </div>
            </div>

            {/* 3-Column Responsive Grid Aligned for 1600px */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {/* Company Name */}
              <FormField
                label="Company Name"
                name="company_name"
                required
                error={errors.company_name?.message}
              >
                <TextInput
                  id="company_name"
                  placeholder="e.g. Acme Industrial Corp"
                  disabled={loading}
                  error={Boolean(errors.company_name)}
                  {...register("company_name")}
                />
              </FormField>

              {/* Business Type with Custom React Hook Dropdown */}
              <FormField label="Business Type" name="business_type">
                <Controller
                  control={control}
                  name="business_type"
                  render={({ field }) => (
                    <SelectInput
                      id="business_type"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      disabled={loading}
                      options={[
                        { label: "Manufacturer", value: "Manufacturer" },
                        { label: "Distributor", value: "Distributor" },
                        { label: "Supplier", value: "Supplier" },
                        { label: "Trader", value: "Trader" },
                      ]}
                    />
                  )}
                />
              </FormField>

              {/* Legal Form with Custom React Hook Dropdown */}
              <FormField label="Legal Form" name="legal_form">
                <Controller
                  control={control}
                  name="legal_form"
                  render={({ field }) => (
                    <SelectInput
                      id="legal_form"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      disabled={loading}
                      options={[
                        { label: "LLC (Limited Liability Company)", value: "LLC" },
                        { label: "Corporation (Inc./Corp)", value: "Corporation" },
                        { label: "Partnership", value: "Partnership" },
                        { label: "Sole Proprietorship", value: "Sole Proprietorship" },
                      ]}
                    />
                  )}
                />
              </FormField>

              {/* Incorporation Date with Custom React Hook Date Picker */}
              <FormField
                label="Incorporation Date"
                name="company_start_date"
                required
                error={errors.company_start_date?.message}
              >
                <Controller
                  control={control}
                  name="company_start_date"
                  render={({ field }) => (
                    <DatePickerInput
                      id="company_start_date"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Select incorporation date"
                      disabled={loading}
                      error={Boolean(errors.company_start_date)}
                    />
                  )}
                />
              </FormField>

              {/* Country */}
              <FormField
                label="Country"
                name="country"
                required
                error={errors.country?.message}
              >
                <TextInput
                  id="country"
                  placeholder="e.g. France, United States, China"
                  disabled={loading}
                  error={Boolean(errors.country)}
                  {...register("country")}
                />
              </FormField>

              {/* City */}
              <FormField
                label="City"
                name="city"
                required
                error={errors.city?.message}
              >
                <TextInput
                  id="city"
                  placeholder="e.g. Paris, New York, Guangzhou"
                  disabled={loading}
                  error={Boolean(errors.city)}
                  {...register("city")}
                />
              </FormField>

              {/* Head Office Address spanning full row */}
              <FormField
                label="Head Office Address"
                name="office_address"
                required
                error={errors.office_address?.message}
                className="col-span-full"
              >
                <TextareaInput
                  id="office_address"
                  placeholder="Street address, building number, suite, postal code..."
                  rows={2}
                  disabled={loading}
                  error={Boolean(errors.office_address)}
                  {...register("office_address")}
                />
              </FormField>
            </div>
          </div>

          {/* Card 2: Operations & Representation */}
          <div className="bg-white rounded-2xl border border-gray-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-[#EBF0FC] text-[#1E2B8F] flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  Operations & Representation
                </h2>
                <p className="text-xs text-gray-500">
                  Contact person, staff size, and manufacturing scale
                </p>
              </div>
            </div>

            {/* 3-Column Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {/* Representative Name */}
              <FormField
                label="Legal Representative Name"
                name="vendor_name"
                required
                error={errors.vendor_name?.message}
              >
                <TextInput
                  id="vendor_name"
                  placeholder="Full name of director / manager"
                  disabled={loading}
                  error={Boolean(errors.vendor_name)}
                  {...register("vendor_name")}
                />
              </FormField>

              {/* Phone Number with Country Flags & International Code */}
              <FormField
                label="Phone Number"
                name="phone_number"
                required
              >
                <Controller
                  control={control}
                  name="phone_number"
                  render={({ field }) => (
                    <PhoneInputField
                      id="phone_number"
                      value={field.value}
                      onChange={(phone) => field.onChange(phone)}
                      onBlur={field.onBlur}
                      defaultCountry="in"
                      disabled={loading}
                      error={Boolean(errors.phone_number)}
                      errorMessage={errors.phone_number?.message}
                    />
                  )}
                />
              </FormField>

              {/* Total Employees with Custom React Hook Dropdown */}
              <FormField
                label="Total Employees"
                name="total_employee"
                required
                error={errors.total_employee?.message}
              >
                <Controller
                  control={control}
                  name="total_employee"
                  render={({ field }) => (
                    <SelectInput
                      id="total_employee"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      disabled={loading}
                      placeholder="Select employee count"
                      error={Boolean(errors.total_employee)}
                      options={[
                        { label: "1-10 employees", value: "1-10" },
                        { label: "11-50 employees", value: "11-50" },
                        { label: "51-200 employees", value: "51-200" },
                        { label: "201-500 employees", value: "201-500" },
                        { label: "500+ employees", value: "500+" },
                      ]}
                    />
                  )}
                />
              </FormField>

              {/* Production Capacity */}
              <FormField
                label="Production Capacity"
                name="production_capacity"
              >
                <TextInput
                  id="production_capacity"
                  placeholder="e.g. 10,000 units / month"
                  disabled={loading}
                  {...register("production_capacity")}
                />
              </FormField>

              {/* Company Website spanning 2 columns on desktop */}
              <FormField
                label="Company Website"
                name="companyWebsite"
                className="md:col-span-1 lg:col-span-2"
              >
                <TextInput
                  id="companyWebsite"
                  placeholder="https://www.yourcompany.com"
                  disabled={loading}
                  {...register("companyWebsite")}
                />
              </FormField>
            </div>
          </div>

          {/* Card 3: Operational Locations */}
          <div className="bg-white rounded-2xl border border-gray-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EBF0FC] text-[#1E2B8F] flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 leading-tight">
                    Operational Locations
                  </h2>
                  <p className="text-xs text-gray-500">
                    Warehouses, factories, branches, or distribution centers
                  </p>
                </div>
              </div>

              <FormButton
                type="button"
                variant="outline"
                size="sm"
                onClick={addLocation}
                disabled={loading}
                icon={Plus}
                className="border-blue-200 text-[#1E2B8F] hover:bg-blue-50"
              >
                Add Location
              </FormButton>
            </div>

            {operationalAddresses.length === 0 ? (
              <div className="p-6 text-center rounded-xl border border-dashed border-gray-200 bg-gray-50/60">
                <p className="text-xs sm:text-sm text-gray-500 font-medium">
                  No additional operational locations added yet. Click "+ Add Location" to add warehouses or branch offices.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {operationalAddresses.map((addr, index) => (
                  <div
                    key={index}
                    className="p-4 sm:p-5 rounded-xl border border-gray-200 bg-[#FAFCFF] space-y-4 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1E2B8F] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
                        Location #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLocation(index)}
                        disabled={loading}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                        title="Remove location"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField label="Location Type">
                        <SelectInput
                          value={addr.location_type}
                          onChange={(val) =>
                            updateLocation(
                              index,
                              "location_type",
                              typeof val === "object" && val?.target
                                ? val.target.value
                                : val
                            )
                          }
                          disabled={loading}
                          options={[
                            { label: "Warehouse", value: "warehouse" },
                            { label: "Branch Office", value: "branch" },
                            { label: "Showroom", value: "showroom" },
                            { label: "Factory", value: "factory" },
                            { label: "Distribution Center", value: "distribution_center" },
                          ]}
                        />
                      </FormField>

                      <FormField label="Description" className="md:col-span-2">
                        <TextInput
                          value={addr.description}
                          onChange={(e) =>
                            updateLocation(index, "description", e.target.value)
                          }
                          placeholder="e.g. Main European distribution warehouse"
                          disabled={loading}
                        />
                      </FormField>

                      <FormField label="Complete Address" className="col-span-full">
                        <TextareaInput
                          value={addr.office_address}
                          onChange={(e) =>
                            updateLocation(index, "office_address", e.target.value)
                          }
                          placeholder="Complete facility address, street, building number, postal code..."
                          rows={2}
                          disabled={loading}
                        />
                      </FormField>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 4: Account Credentials */}
          <div className="bg-white rounded-2xl border border-gray-200/90 shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-[#EBF0FC] text-[#1E2B8F] flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-tight">
                  Account Credentials
                </h2>
                <p className="text-xs text-gray-500">
                  Primary vendor communication & login access
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="lg:col-span-1">
                <FormField
                  label="Business Email Address"
                  name="email"
                  required
                  error={errors.email?.message}
                >
                  <TextInput
                    id="email"
                    type="email"
                    placeholder="contact@yourcompany.com"
                    disabled={loading}
                    error={Boolean(errors.email)}
                    {...register("email")}
                  />
                </FormField>
              </div>

              <div className="lg:col-span-2 bg-[#F6F9FF] border border-[#D8E4FC] rounded-xl p-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#1E2B8F] flex-shrink-0 mt-0.5" />
                <div className="text-xs text-gray-600 leading-relaxed">
                  <span className="font-semibold text-gray-800">Verification & Access Notice:</span> Your official vendor account credentials and dashboard activation instructions will be dispatched to this business email once verified by the DIABA admin team.
                </div>
              </div>
            </div>
          </div>

          {/* Form Submit / Actions Bar */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <FormButton
              type="button"
              variant="outline"
              size="lg"
              onClick={handleBack}
              disabled={loading}
            >
              Cancel
            </FormButton>
            <FormButton
              type="submit"
              size="lg"
              loading={loading}
              loadingText="Submitting Registration..."
            >
              Register Company
            </FormButton>
          </div>
        </form>
      </main>
    </div>
  );
};

export default VendorRegisterForm;
