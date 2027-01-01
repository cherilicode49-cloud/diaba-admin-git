import React, { useState } from "react";
import { Eye, EyeOff, Lock, LucideIcon } from "lucide-react";

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  icon?: LucideIcon | null;
  error?: boolean;
}

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(({ icon: Icon = Lock, error, className = "", disabled, ...props }, ref) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative w-full">
      {Icon && (
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none flex items-center justify-center">
          <Icon className="w-4.5 h-4.5" />
        </div>
      )}

      <input
        ref={ref}
        type={showPassword ? "text" : "password"}
        disabled={disabled}
        className={`w-full h-11 rounded-xl bg-white border text-sm text-gray-800 placeholder:text-gray-400 outline-none transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${Icon ? "pl-11" : "pl-3.5"
          } pr-11 ${error
            ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100"
            : "border-slate-200/90 hover:border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15"
          } ${disabled
            ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200 opacity-70"
            : ""
          } ${className}`}
        {...props}
      />

      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center focus:outline-none"
        title={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Eye className="w-4 h-4" />
        )}
      </button>
    </div>
  );
});

PasswordInput.displayName = "PasswordInput";
export default PasswordInput;
