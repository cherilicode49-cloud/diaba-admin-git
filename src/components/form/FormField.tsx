import React from "react";

export interface FormFieldProps {
  label?: string;
  name?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  required,
  error,
  hint,
  children,
  className = "",
}) => {
  return (
    <div className={`flex flex-col space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={name}
          className="text-xs font-semibold text-gray-700 select-none block"
        >
          {label} {required && <span className="text-red-500 font-bold">*</span>}
        </label>
      )}

      <div className="w-full">{children}</div>

      {hint && !error && (
        <p className="text-[11px] text-gray-500 leading-tight">{hint}</p>
      )}

      {error && (
        <p className="text-xs text-red-500 font-medium leading-tight mt-0.5 animate-fadeIn">
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;
