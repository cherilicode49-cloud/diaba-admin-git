import React, { useState, useMemo } from "react";
import { Plus, TicketPercent, Users, Copy, Check, Percent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumn } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { StatCard, StatGrid } from "@/components/common";
import { useToast } from "@/hooks/use-toast";
import { usePromoCodes } from "../hooks";
import { PromoCodeDialog } from "../components";
import { PromoCode } from "../types";

export const PromocodeManagement: React.FC<any> = ({ permissions }) => {
  const {
    promoCodes,
    influencers,
    loading,
    submitting,
    refreshPromoCodes,
    createPromoCode,
    promocodeStatusUpdateApi,
  } = usePromoCodes();

  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Top KPI Stats
  const stats = useMemo(() => {
    const total = promoCodes.length;
    const active = promoCodes.filter((p) => p.status === "Active" || p.status === "active").length;
    const uniqueInfluencers = new Set(
      promoCodes.map((p) => p.influencer).filter(Boolean)
    ).size;
    const avgDiscount =
      total > 0
        ? Math.round(
            promoCodes.reduce((sum, p) => sum + (Number(p.discount) || 0), 0) / total
          )
        : 0;

    return { total, active, uniqueInfluencers, avgDiscount };
  }, [promoCodes]);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast({
      title: "Copied!",
      description: `Promo code ${code} copied to clipboard`,
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const columns: DataTableColumn<PromoCode>[] = [
    {
      key: "promocode",
      header: "Promo Code",
      render: (item: PromoCode) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-slate-900 bg-indigo-50 border border-indigo-200/80 px-2.5 py-1 rounded-lg text-sm tracking-wider">
            {item.promocode}
          </span>
          <button
            type="button"
            onClick={() => handleCopy(item.promocode)}
            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
            title="Copy promo code"
          >
            {copiedCode === item.promocode ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>
      ),
    },
    {
      key: "influencer",
      header: "Partner Influencer",
      render: (item: PromoCode) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs">
            {item.influencer_name ? item.influencer_name.charAt(0).toUpperCase() : "I"}
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-slate-800 text-sm">
              {item.influencer_name || "Direct Marketing"}
            </span>
            <span className="text-xs text-slate-400">
              {item.influencer ? `Influencer ID: ${item.influencer}` : "Universal Code"}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "product_name",
      header: "Product",
      render: (item: PromoCode) =>
        item.product_name || item.product ? (
          <div className="flex items-center gap-2.5 max-w-[260px]">
            {item.product_image ? (
              <img
                src={item.product_image.replace(/^http:\/\//i, "https://")}
                alt={item.product_name || "Product"}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
              />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-[10px] font-bold text-slate-400">
                IMG
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p
                className="text-xs font-semibold text-slate-800 truncate"
                title={item.product_name || String(item.product)}
              >
                {item.product_name || `Product #${item.product}`}
              </p>
              {item.product_code && (
                <p className="text-[11px] font-mono text-slate-400 truncate">
                  {item.product_code}
                </p>
              )}
            </div>
          </div>
        ) : (
          <span className="text-xs text-slate-400">All Products</span>
        ),
    },
    {
      key: "discount",
      header: "Discount Value",
      render: (item: PromoCode) => (
        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs">
          <Percent className="w-3.5 h-3.5 text-emerald-600" />
          {item.discount}% OFF
        </span>
      ),
    },
    {
      key: "expiry_date",
      header: "Usage & Expiry",
      render: (item: PromoCode) => (
        <div className="flex flex-col text-xs">
          {item.no_of_promocode !== undefined && (
            <span className="font-semibold text-slate-700">
              {item.remaining_promocode ?? item.no_of_promocode} / {item.no_of_promocode} left
            </span>
          )}
          <span className="text-[11px] text-slate-400">
            {item.expiry_date ? `Exp: ${item.expiry_date}` : "No expiry"}
          </span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status Toggle",
      render: (item: PromoCode) => (
        <StatusCell
          item={item}
          setSave={() => refreshPromoCodes()}
          permissions={permissions?.update !== false}
          save={false}
          apiLink={promocodeStatusUpdateApi}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <StatGrid columns={4}>
        <StatCard
          title="Total Promo Codes"
          value={stats.total}
          subtext="Configured discount vouchers"
          icon={TicketPercent}
          color="indigo"
        />
        <StatCard
          title="Active Live Vouchers"
          value={stats.active}
          subtext="Available for customer redemption"
          icon={TicketPercent}
          color="emerald"
        />
        <StatCard
          title="Affiliate Influencers"
          value={stats.uniqueInfluencers}
          subtext="Partners with active vouchers"
          icon={Users}
          color="teal"
        />
        <StatCard
          title="Average Discount"
          value={`${stats.avgDiscount}%`}
          subtext="Across all promotional codes"
          icon={Percent}
          color="amber"
        />
      </StatGrid>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Promo Codes Directory</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage influencer discount vouchers and checkout redemption codes
            </p>
          </div>
          {permissions?.create !== false && (
            <Button
              onClick={() => setIsDialogOpen(true)}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-4 py-2 shadow-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Create Promo Code
            </Button>
          )}
        </div>

        <DataTable
          data={promoCodes}
          columns={columns}
          searchPlaceholder="Search promo codes or influencer..."
          searchFields={["promocode", "influencer_name"]}
          filters={[]}
          actions={[]}
          onRefresh={refreshPromoCodes}
          loading={loading}
          isLoadApi={false}
          emptyMessage="No promo codes found"
        />
      </div>

      {/* Create Dialog */}
      <PromoCodeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        influencers={influencers}
        onSubmit={createPromoCode}
        loading={submitting}
      />
    </div>
  );
};

export default PromocodeManagement;
