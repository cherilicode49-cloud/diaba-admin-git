import React from "react";
import { LucideIcon } from "lucide-react";

export interface TextInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon;
  error?: boolean;
  rightElement?: React.ReactNode;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
  ({ icon: Icon, error, rightElement, className = "", disabled, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {Icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none flex items-center justify-center">
            <Icon className="w-4.5 h-4.5" />
          </div>
        )}

        <input
          ref={ref}
          disabled={disabled}
          className={`w-full h-11 rounded-xl bg-white border text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:outline-none focus-visible:outline-none transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.03)] ${
            Icon ? "pl-11" : "pl-3.5"
          } ${rightElement ? "pr-11" : "pr-3.5"} ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-100 focus-visible:ring-2 focus-visible:ring-red-100"
              : "border-slate-200/90 hover:border-slate-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 focus-visible:border-orange-500 focus-visible:ring-2 focus-visible:ring-orange-500/15"
          } ${
            disabled
              ? "bg-gray-50 text-gray-400 cursor-not-allowed border-gray-200 opacity-70"
              : ""
          } ${className}`}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
    );
  }
);

TextInput.displayName = "TextInput";
export default TextInput;
