import React from "react";
import { DollarSign, ShoppingCart, Users, PackageCheck, TrendingUp, Store } from "lucide-react";
import { AdminAnalyticsData } from "../../types";

interface AdminKpiCardsProps {
  analytics: AdminAnalyticsData;
}

export const AdminKpiCards: React.FC<AdminKpiCardsProps> = ({ analytics }) => {
  const cards = [
    {
      title: "Gross Revenue",
      value: `₣${(analytics.totalRevenue / 1000).toLocaleString(undefined, {
        maximumFractionDigits: 1,
      })}k`,
      subtext: "+18.4% vs last cycle",
      icon: DollarSign,
      iconBg: "bg-blue-50 text-blue-600",
      accent: "from-blue-600/10 via-indigo-600/5 to-transparent",
      badge: "Healthy Growth",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    {
      title: "Total Orders",
      value: analytics.totalOrders.toLocaleString(),
      subtext: `${analytics.orderStatusDistribution[0]?.count || 0} completed & delivered`,
      icon: ShoppingCart,
      iconBg: "bg-indigo-50 text-indigo-600",
      accent: "from-indigo-600/10 via-violet-600/5 to-transparent",
      badge: "+12.2%",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    },
    {
      title: "Active Vendors",
      value: analytics.approvedVendors.toLocaleString(),
      subtext: `${analytics.pendingVendors} pending partner approval`,
      icon: Store,
      iconBg: "bg-emerald-50 text-emerald-600",
      accent: "from-emerald-600/10 via-teal-600/5 to-transparent",
      badge: `${analytics.totalVendors} Total`,
      badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
    },
    {
      title: "Live Products",
      value: analytics.approvedProducts.toLocaleString(),
      subtext: `${analytics.pendingProducts} items awaiting review`,
      icon: PackageCheck,
      iconBg: "bg-amber-50 text-amber-600",
      accent: "from-amber-600/10 via-orange-600/5 to-transparent",
      badge: `${analytics.totalProducts} In Catalog`,
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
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
              className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${card.accent} rounded-bl-full pointer-events-none transition-transform group-hover:scale-110`}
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
              {card.badge && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${card.badgeColor}`}
                >
                  {card.badge}
                </span>
              )}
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
