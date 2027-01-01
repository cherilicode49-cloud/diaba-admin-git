import React from "react";
import { Package, Star, Layers, ShoppingCart, Activity } from "lucide-react";
import { StatCard, StatGrid } from "@/components/common";
import { CustomerAnalytics, formatAmount } from "./types";

interface CustomerStatsCardsProps {
  analytics: CustomerAnalytics;
}

export const CustomerStatsCards: React.FC<CustomerStatsCardsProps> = ({ analytics }) => {
  return (
    <div className="mx-auto px-6 mb-8">
      <StatGrid columns={5}>
        <StatCard
          title="Total Orders"
          value={analytics.totalOrders}
          subtext={`Avg ${analytics.avgBulkSize.toFixed(0)} items/order`}
          icon={Package}
          color="blue"
        />
        <StatCard
          title="Loyalty Score"
          value={`${analytics.loyaltyScore}/100`}
          subtext={analytics.segment}
          icon={Star}
          color="amber"
        />
        <StatCard
          title="Avg Bulk Size"
          value={`${analytics.avgBulkSize.toFixed(0)} items`}
          subtext={
            analytics.isVolumeCustomer
              ? "Volume Customer"
              : "Regular Customer"
          }
          icon={Layers}
          color="purple"
        />
        <StatCard
          title="Cart Value (XOF)"
          value={`XOF ${formatAmount(analytics.cartValue)}`}
          subtext={`${analytics.cartItemsCount} active items`}
          icon={ShoppingCart}
          color="teal"
        />
        <StatCard
          title="Risk Level"
          value={analytics.riskLevel}
          subtext="Account health & activity"
          icon={Activity}
          color={
            analytics.riskLevel === "Low"
              ? "emerald"
              : analytics.riskLevel === "Medium"
                ? "amber"
                : "red"
          }
        />
      </StatGrid>
    </div>
  );
};
