import React from "react";
import { Package, DollarSign, Target, Clock, Layers } from "lucide-react";
import { StatCard, StatGrid } from "@/components/common";
import { formatCFA } from "./types";

interface VendorStatsCardsProps {
  totalProducts: number;
  totalVariants: number;
  totalNetRevenue: number;
  totalNetProfit: number;
  pendingPayment: number;
}

export const VendorStatsCards: React.FC<VendorStatsCardsProps> = ({
  totalProducts,
  totalVariants,
  totalNetRevenue,
  totalNetProfit,
  pendingPayment,
}) => {
  return (
    <div className="mx-auto px-6 mb-8">
      <StatGrid columns={4}>
        <StatCard
          title="Total Products"
          value={totalProducts}
          icon={Package}
          color="blue"
          subtext={
            <div className="flex items-center text-blue-600 font-medium">
              <Layers className="w-3.5 h-3.5 mr-1" />
              <span>{totalVariants} variants</span>
            </div>
          }
        />

        <StatCard
          title="Net Revenue"
          value={formatCFA(totalNetRevenue)}
          icon={DollarSign}
          color="emerald"
          trend={{ value: "Total customer payments", isPositive: true }}
        />

        <StatCard
          title="Net Profit"
          value={formatCFA(totalNetProfit)}
          icon={Target}
          color="teal"
          subtext={<span className="text-teal-600">Revenue − Vendor cost</span>}
        />

        <StatCard
          title="Pending Payment"
          value={formatCFA(pendingPayment)}
          icon={Clock}
          color="amber"
          subtext={
            <span className="text-amber-600">Yet to be paid to vendor</span>
          }
        />
      </StatGrid>
    </div>
  );
};
