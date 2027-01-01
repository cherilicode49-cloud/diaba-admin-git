// components/PhoneInput.tsx
import React from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

interface CustomPhoneInputProps {
  value: string;
  onChange: (value: string, country: any) => void;
  name?: string;
  error?: string;
  label?: string;
  placeholder?: string;
  country?: string;
  className?: string;
}

const CustomPhoneInput: React.FC<CustomPhoneInputProps> = ({
  value,
  onChange,
  name = "phone_number",
  error,
  label = "Phone Number",
  placeholder = "Enter phone number",
  country = null,
  className = "",
}) => {
  return (
    <div className={`space-y-2  flex items-center `}>
      {/* {label && (
        <label htmlFor={name} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )} */}
      <PhoneInput
        country={ country ? "sn" : "cn"}
        value={value}
        onChange={onChange}
        inputProps={{
          name,
          required: true,
          id: name,
        }}
        inputClass={`!w-full !h-11 !px-12 !text-sm !rounded-xl !border !border-slate-200 !bg-white hover:!border-slate-300 focus:!border-orange-500 focus:!ring-2 focus:!ring-orange-500/15 !outline-none transition-all shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${className}`}
        buttonClass="!border-slate-200 !rounded-l-xl !bg-slate-50 hover:!bg-slate-100"
        placeholder={placeholder}
        specialLabel={""}
        enableSearch
        isValid={(val: string, country: any) => {
          const cleanedVal = val.replace(/\D/g, "");
          return cleanedVal.length >= 10 && cleanedVal.length <= 14;
        }}
      />
      {/* {error && <p className="text-sm text-red-500">{error}</p>} */}
    </div>
  );
};

export default CustomPhoneInput;
