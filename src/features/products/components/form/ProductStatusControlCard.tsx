// src/features/products/components/form/ProductStatusControlCard.tsx
import React from "react";
import { UseFormReturn, Controller } from "react-hook-form";
import { ProductFormData } from "../../types";
import { Switch } from "@/components/ui/switch";
import { Activity, HelpCircle, CheckCircle, EyeOff } from "lucide-react";

interface ProductStatusControlCardProps {
  form: UseFormReturn<ProductFormData>;
}

export const ProductStatusControlCard: React.FC<ProductStatusControlCardProps> = ({ form }) => {
  const { control, watch } = form;
  const currentStatus = watch("status");
  const isInquiry = watch("is_inquiry");

  const isActive = currentStatus === "Active";

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Activity className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Publishing & Status</h2>
            <p className="text-[11px] text-slate-500">Live catalog visibility and purchasing mode</p>
          </div>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
            isActive
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-100 text-slate-500 border-slate-200"
          }`}
        >
          {isActive ? "Active in App" : "Inactive / Draft"}
        </span>
      </div>

      <div className="space-y-3">
        {/* 1. Active Catalog Status */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 hover:border-slate-300 transition-colors">
          <div className="space-y-0.5 pr-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              {isActive ? (
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              )}
              Active Catalog Status
            </span>
            <span className="text-[11px] text-slate-500 block leading-tight">
              {isActive
                ? "Published and discoverable by buyers in mobile app"
                : "Hidden from customer search results and feeds"}
            </span>
          </div>

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Switch
                checked={field.value === "Active"}
                onCheckedChange={(checked) =>
                  field.onChange(checked ? "Active" : "Inactive")
                }
              />
            )}
          />
        </div>

        {/* 2. Inquiry / Quotation Only */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/80 border border-slate-200/70 hover:border-slate-300 transition-colors">
          <div className="space-y-0.5 pr-2">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              Inquiry / Quotation Only
            </span>
            <span className="text-[11px] text-slate-500 block leading-tight">
              {isInquiry
                ? "Direct checkout disabled; customers must submit quote inquiry"
                : "Standard direct online ordering enabled"}
            </span>
          </div>

          <Controller
            name="is_inquiry"
            control={control}
            render={({ field }) => (
              <Switch
                checked={Boolean(field.value)}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </div>
      </div>
    </div>
  );
};
