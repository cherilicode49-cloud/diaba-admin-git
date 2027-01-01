import React from "react";
import { DollarSign, ShoppingCart, Package, Clock, TrendingUp } from "lucide-react";

interface VendorKpiCardsProps {
  revenue?: number | string;
  totalOrders?: number | string;
  productsListed?: number | string;
  pendingApproval?: number | string;
}

export const VendorKpiCards: React.FC<VendorKpiCardsProps> = ({
  revenue = "0",
  totalOrders = 0,
  productsListed = 0,
  pendingApproval = 0,
}) => {
  const cards = [
    {
      title: "Total Revenue",
      value: typeof revenue === "number" ? `₣${revenue.toLocaleString()}` : String(revenue).startsWith("₣") ? revenue : `₣${revenue}`,
      subtext: "Gross merchant earnings",
      icon: DollarSign,
      iconBg: "bg-emerald-50 text-emerald-600",
      accent: "from-emerald-500/10 via-teal-500/5 to-transparent",
    },
    {
      title: "Total Orders",
      value: Number(totalOrders).toLocaleString(),
      subtext: "Customer purchases fulfilled",
      icon: ShoppingCart,
      iconBg: "bg-blue-50 text-blue-600",
      accent: "from-blue-500/10 via-indigo-500/5 to-transparent",
    },
    {
      title: "Products Listed",
      value: Number(productsListed).toLocaleString(),
      subtext: "Active items in store catalog",
      icon: Package,
      iconBg: "bg-indigo-50 text-indigo-600",
      accent: "from-indigo-500/10 via-violet-500/5 to-transparent",
    },
    {
      title: "Pending Approvals",
      value: Number(pendingApproval).toLocaleString(),
      subtext: "Products awaiting admin verification",
      icon: Clock,
      iconBg: "bg-amber-50 text-amber-600",
      accent: "from-amber-500/10 via-orange-500/5 to-transparent",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="relative overflow-hidden bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all group"
          >
            <div
              className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl ${card.accent} rounded-bl-full pointer-events-none transition-transform group-hover:scale-110`}
            />

            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {card.title}
              </span>
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${card.iconBg}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2 mb-1">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{card.value}</h3>
            </div>

            <p className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{card.subtext}</span>
            </p>
          </div>
        );
      })}
    </div>
  );
};
