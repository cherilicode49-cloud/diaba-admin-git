import React from "react";
import {
  Clock,
  DollarSign,
  Package,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Ship,
} from "lucide-react";
import { OrderStatusKey } from "../types";

interface OrderTabsNavProps {
  activeTab: OrderStatusKey;
  onTabChange: (tab: OrderStatusKey) => void;
  counts?: Partial<Record<OrderStatusKey, number>>;
}

export const ORDER_TABS: {
  key: OrderStatusKey;
  label: string;
  icon: React.ElementType;
}[] = [
  { key: "Confirm", label: "Confirm", icon: Clock },
  { key: "pending", label: "Pending", icon: DollarSign },
  { key: "In Progress", label: "In Progress", icon: Package },
  { key: "Completed", label: "Completed", icon: CheckCircle },
  { key: "failed", label: "Failed", icon: XCircle },
  { key: "inquiry", label: "Inquiry", icon: AlertTriangle },
  { key: "container_request", label: "Container Request", icon: Ship },
];

export const OrderTabsNav: React.FC<OrderTabsNavProps> = ({
  activeTab,
  onTabChange,
  counts,
}) => {
  return (
    <div className="flex items-center border-b border-slate-200 bg-white overflow-x-auto select-none rounded-t-2xl custom-scrollbar">
      {ORDER_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.key;
        const count = counts?.[tab.key];

        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onTabChange(tab.key)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold transition-all whitespace-nowrap cursor-pointer border-b-2 ${
              isActive
                ? "bg-[#fbf4eb] text-[#c2410c] border-[#ea580c] shadow-2xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent"
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 transition-colors ${
                isActive ? "text-[#ea580c]" : "text-slate-400 group-hover:text-slate-600"
              }`}
            />
            <span>{tab.label}</span>
            {count != null && count > 0 && (
              <span
                className={`ml-1 text-[11px] font-bold px-1.5 py-0.2 rounded-full leading-tight ${
                  isActive
                    ? "bg-[#fed7aa] text-[#9a3412]"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
