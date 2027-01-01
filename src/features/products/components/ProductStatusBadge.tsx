// src/features/products/components/ProductStatusBadge.tsx
import React from "react";
import { Badge } from "@/components/ui/badge";

interface ProductStatusBadgeProps {
  status: string;
}

export const ProductStatusBadge: React.FC<ProductStatusBadgeProps> = ({ status }) => {
  const isActive = status?.toLowerCase() === "active";

  return (
    <Badge
      variant="outline"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold uppercase tracking-wider ${
        isActive
          ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
          : "bg-slate-100 text-slate-600 border-slate-200/80"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isActive ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
        }`}
      />
      {status || "Inactive"}
    </Badge>
  );
};
