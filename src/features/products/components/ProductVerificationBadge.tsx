// src/features/products/components/ProductVerificationBadge.tsx
import React from "react";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

interface ProductVerificationBadgeProps {
  status: string;
}

export const ProductVerificationBadge: React.FC<ProductVerificationBadgeProps> = ({
  status,
}) => {
  const s = status?.toLowerCase();

  if (s === "approved") {
    return (
      <Badge
        variant="outline"
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-2xs"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        Approved
      </Badge>
    );
  }

  if (s === "rejected") {
    return (
      <Badge
        variant="outline"
        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border-rose-200/80 shadow-2xs"
      >
        <XCircle className="w-3.5 h-3.5 text-rose-600" />
        Rejected
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border-amber-200/80 shadow-2xs"
    >
      <Clock className="w-3.5 h-3.5 text-amber-600" />
      Pending Review
    </Badge>
  );
};
