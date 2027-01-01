import React, { useState, useMemo } from "react";
import { Plus, Edit, CreditCard, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumn } from "@/components/table";
import StatusCell from "@/components/StatusCell";
import { StatCard, StatGrid } from "@/components/common";
import { usePaymentBanners } from "../hooks";
import { PaymentBannerDialog } from "../components";
import { PaymentCargoBanner, PaymentCargoBannerFormData } from "../types";

export const PaymentCargoBannerManagement: React.FC<any> = ({ permissions }) => {
  const {
    banners,
    loading,
    submitting,
    refreshBanners,
    savePaymentBanner,
    paymentCargoBannerUpdateApi,
  } = usePaymentBanners();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<PaymentCargoBanner | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Top KPI Stats
  const stats = useMemo(() => {
    const total = banners.length;
    const active = banners.filter((b) => b.status === "Active" || b.status === "active").length;
    const inactive = total - active;
    return { total, active, inactive };
  }, [banners]);

  const handleCreate = () => {
    setSelectedBanner(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: PaymentCargoBanner) => {
    setSelectedBanner(item);
    setIsDialogOpen(true);
  };

  const columns: DataTableColumn<PaymentCargoBanner>[] = [
    {
      key: "banner",
      header: "Payment Banner Graphic",
      render: (item: PaymentCargoBanner) => {
        const imgUrl =
          typeof item.banner === "string"
            ? item.banner
            : item.banner
              ? URL.createObjectURL(item.banner as File)
              : null;

        return (
          <div className="flex items-center gap-3">
            <div
              onClick={() => imgUrl && setPreviewImage(imgUrl)}
              className={`w-32 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 flex items-center justify-center relative group ${imgUrl ? "cursor-pointer" : ""
                }`}
            >
              {imgUrl ? (
                <>
                  <img
                    src={imgUrl}
                    alt="Payment Banner"
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Eye className="w-5 h-5 text-white" />
                  </div>
                </>
              ) : (
                <CreditCard className="text-slate-400 w-6 h-6" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-slate-800 text-sm">
                Payment &amp; Cargo Graphic
              </span>
              <span className="text-xs text-slate-400">ID: {item.id}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (item: PaymentCargoBanner) => (
        <span
          className={`px-2.5 py-1 text-xs font-bold rounded-full ${item.status === "Active"
            ? "bg-emerald-100 text-emerald-800"
            : "bg-rose-100 text-rose-800"
            }`}
        >
          {item.status === "Active" ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  const actions = [
    {
      icon: Edit,
      label: "Edit Banner",
      onClick: (item: PaymentCargoBanner) => handleEdit(item),
      variant: "ghost" as const,
    },
  ];

  const handleSubmit = async (formData: PaymentCargoBannerFormData, isEdit: boolean) => {
    return await savePaymentBanner(formData, isEdit);
  };

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <StatGrid columns={3}>
        <StatCard
          title="Total Payment Banners"
          value={stats.total}
          subtext="Checkout & cargo banners"
          icon={CreditCard}
          color="purple"
        />
        <StatCard
          title="Active Live Graphics"
          value={stats.active}
          subtext="Displayed on payment gateways"
          icon={CreditCard}
          color="emerald"
        />
        <StatCard
          title="Inactive Creatives"
          value={stats.inactive}
          subtext="Hidden from customer screens"
          icon={CreditCard}
          color="amber"
        />
      </StatGrid>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Payment Banners Gallery</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage promotional &amp; informational graphics displayed during payment &amp; shipping selection
            </p>
          </div>
          {permissions?.create !== false && (
            <Button
              onClick={handleCreate}
              className="rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-medium text-xs px-4 py-2 shadow-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Upload Banner
            </Button>
          )}
        </div>

        <DataTable
          data={banners}
          columns={columns}
          searchPlaceholder="Search banners..."
          searchFields={[]}
          filters={[]}
          actions={actions}
          onRefresh={refreshBanners}
          loading={loading}
          isLoadApi={false}
          emptyMessage="No payment banners found"
        />
      </div>

      {/* Dialog */}
      <PaymentBannerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        banner={selectedBanner}
        onSubmit={handleSubmit}
        loading={submitting}
      />

      {/* Lightbox Preview */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img
              src={previewImage}
              alt="Enlarged Payment Banner"
              className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentCargoBannerManagement;
