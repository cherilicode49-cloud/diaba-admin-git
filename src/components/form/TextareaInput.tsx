import React from "react";

export interface TextareaInputProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const TextareaInput = React.forwardRef<
  HTMLTextAreaElement,
  TextareaInputProps
>(({ error, className = "", disabled, rows = 3, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      rows={rows}
      disabled={disabled}
      className={`w-full rounded-xl bg-white border p-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:outline-none focus-visible:outline-none transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.03)] resize-y ${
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
  );
});

TextareaInput.displayName = "TextareaInput";
export default TextareaInput;
