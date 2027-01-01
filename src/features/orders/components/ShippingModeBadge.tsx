import React from "react";
import { Plane, Ship, Truck } from "lucide-react";

interface ShippingModeBadgeProps {
  airPrice?: string | number;
  shipPrice?: string | number;
  expressPrice?: string | number;
  currency?: string;
}

const parseNum = (val: any): number => {
  if (!val) return 0;
  return parseFloat(String(val).replace(/[\s\u00A0]/g, "")) || 0;
};

const formatPrice = (val: number): string => {
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

export const ShippingModeBadge: React.FC<ShippingModeBadgeProps> = ({
  airPrice,
  shipPrice,
  expressPrice,
  currency = "XOF",
}) => {
  const air = parseNum(airPrice);
  const ship = parseNum(shipPrice);
  const express = parseNum(expressPrice);

  if (air > 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
        <Plane className="w-3.5 h-3.5 shrink-0" />
        <span>
          Air • {formatPrice(air)} {currency}
        </span>
      </div>
    );
  }

  if (ship > 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-semibold text-teal-700">
        <Ship className="w-3.5 h-3.5 shrink-0" />
        <span>
          Sea • {formatPrice(ship)} {currency}
        </span>
      </div>
    );
  }

  if (express > 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-semibold text-purple-700">
        <Truck className="w-3.5 h-3.5 shrink-0" />
        <span>
          Road • {formatPrice(express)} {currency}
        </span>
      </div>
    );
  }

  return <span className="text-xs text-slate-400">Standard</span>;
};
