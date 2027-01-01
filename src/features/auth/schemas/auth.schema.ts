import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  captcha: z.string().min(1, "Captcha is required"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const vendorRegisterSchema = z.object({
  company_name: z.string().min(2, "Company name is required"),
  business_type: z.string().default("Manufacturer"),
  legal_form: z.string().default("LLC"),
  country: z.string().min(1, "Country is required"),
  city: z.string().min(1, "City is required"),
  office_address: z.string().min(3, "Head office address is required"),
  company_start_date: z
    .string()
    .min(1, "Incorporation date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid date"),
  total_employee: z.string().min(1, "Please select total employee count"),
  production_capacity: z.string().optional(),
  vendor_name: z.string().min(2, "Representative name is required"),
  phone_number: z
    .string()
    .min(8, "Phone number is required")
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 8 && digits.length <= 15;
      },
      {
        message: "Please enter a valid mobile number with country code (8-15 digits)",
      }
    ),
  companyWebsite: z.string().optional(),
  email: z.string().email("Valid business email is required"),
});

export type VendorRegisterFormData = z.infer<typeof vendorRegisterSchema>;
