import * as React from "react";

import { cn } from "@/lib/utils";

type TextareaProps = React.ComponentProps<"textarea"> & {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
};

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, value, onChange, ...props }, ref) => {
    return (
      <textarea
        translate="no"
        className={cn(
          "flex min-h-[80px] w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm placeholder:text-muted-foreground outline-none transition-all duration-150 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-slate-300 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 disabled:cursor-not-allowed disabled:opacity-50 notranslate",
          className
        )}
        value={value ?? ""}
        onChange={onChange}
        ref={ref}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";
