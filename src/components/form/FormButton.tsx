import React from "react";
import { Loader2, LucideIcon } from "lucide-react";

export interface FormButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  loadingText?: string;
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
}

export const FormButton = React.forwardRef<HTMLButtonElement, FormButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      loading = false,
      loadingText,
      icon: Icon,
      iconPosition = "left",
      className = "",
      disabled,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
      md: "h-11 px-6 text-sm rounded-xl gap-2",
      lg: "h-12 px-8 text-base rounded-xl gap-2.5",
    }[size];

    const variantClasses = {
      primary:
        "bg-[#1E2B8F] hover:bg-[#162172] text-white shadow-sm shadow-[#1E2B8F]/25 focus:ring-[#1E2B8F]/30",
      secondary:
        "bg-gray-100 hover:bg-gray-200 text-gray-800 shadow-xs focus:ring-gray-300",
      outline:
        "border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 shadow-xs focus:ring-gray-200",
      danger:
        "bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-500/25 focus:ring-red-300",
      ghost:
        "bg-transparent hover:bg-gray-100 text-gray-700 focus:ring-gray-200",
    }[variant];

    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={`inline-flex items-center justify-center font-semibold transition-all duration-150 outline-none select-none focus:ring-2 cursor-pointer ${sizeClasses} ${variantClasses} ${
          isDisabled ? "opacity-60 cursor-not-allowed hover:shadow-none pointer-events-none" : ""
        } ${className}`}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-current" />
            <span>{loadingText || children}</span>
          </>
        ) : (
          <>
            {Icon && iconPosition === "left" && <Icon className="w-4 h-4 flex-shrink-0" />}
            {children}
            {Icon && iconPosition === "right" && <Icon className="w-4 h-4 flex-shrink-0" />}
          </>
        )}
      </button>
    );
  }
);

FormButton.displayName = "FormButton";
export default FormButton;
