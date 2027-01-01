import React, { useState, useMemo } from "react";
import { Plus, Edit, Image as ImageIcon, Eye, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableColumn } from "@/components/table";
import { StatCard, StatGrid } from "@/components/common";
import { IMAGE } from "@/config/api.config";
import { useBanners } from "../hooks";
import { BannerDialog } from "../components";
import { Banner } from "../types";

export const BannersManagement: React.FC<any> = ({ permissions }) => {
  const { banners, loading, submitting, refreshBanners, saveBanner } = useBanners();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Top KPI Stats
  const stats = useMemo(() => {
    const total = banners.length;
    const active = banners.filter((b) => b.status === "active").length;
    const container = banners.filter((b) => b.banner_type === "container").length;
    const popups = banners.filter((b) => b.banner_type === "marketing_popup").length;
    return { total, active, container, popups };
  }, [banners]);

  const handleCreate = () => {
    setSelectedBanner(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (item: Banner) => {
    setSelectedBanner(item);
    setIsDialogOpen(true);
  };

  const getPlacementBadge = (type: string) => {
    switch (type) {
      case "container":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "inquiry":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "marketing_popup":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  const columns: DataTableColumn<Banner>[] = [
    {
      key: "image",
      header: "Graphic Preview",
      render: (item: Banner) => {
        const imgUrl = item.image
          ? item.image.startsWith("http")
            ? item.image
            : `${IMAGE}${item.image}`
          : null;

        return (
          <div className="flex items-center gap-3">
            <div
              onClick={() => imgUrl && setPreviewImage(imgUrl)}
              className={`w-20 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 flex items-center justify-center relative group ${imgUrl ? "cursor-pointer" : ""
                }`}
            >
              {imgUrl ? (
                <>
                  <img
                    src={imgUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Eye className="w-4 h-4 text-white" />
                  </div>
                </>
              ) : (
                <ImageIcon className="text-slate-400 w-5 h-5" />
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "title",
      header: "Banner Title",
      render: (item: Banner) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900 text-sm">{item.title}</span>
          {/* <span className="text-xs text-slate-400 font-mono">ID: {item.id}</span> */}
        </div>
      ),
    },
    {
      key: "banner_for",
      header: "Banner For",
      render: (item: Banner) => {
        const val = (item.banner_for || "web").toLowerCase();
        return (
          <span
            className={`inline-flex items-center px-2.5 py-1 text-xs font-bold rounded-lg border uppercase tracking-wider ${
              val === "app"
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-sky-50 text-sky-700 border-sky-200"
            }`}
          >
            {item.banner_for || "web"}
          </span>
        );
      },
    },
    {
      key: "banner_type",
      header: "Placement",
      render: (item: Banner) => (
        <span
          className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-lg border capitalize ${getPlacementBadge(
            item.banner_type
          )}`}
        >
          {item.banner_type?.replace(/_/g, " ")}
        </span>
      ),
    },
    {
      key: "language",
      header: "Target Language",
      render: (item: Banner) => (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-md bg-slate-100 text-slate-700 uppercase tracking-wider">
          <Globe className="w-3 h-3 text-slate-400" />
          {item.language}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item: Banner) => (
        <span
          className={`px-2.5 py-1 text-xs font-bold rounded-full ${item.status === "active"
            ? "bg-emerald-100 text-emerald-800"
            : "bg-rose-100 text-rose-800"
            }`}
        >
          {item.status === "active" ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  const actions = [
    {
      icon: Edit,
      label: "Edit Banner",
      onClick: (item: Banner) => handleEdit(item),
      variant: "ghost" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Stats Grid */}
      <StatGrid columns={4}>
        <StatCard
          title="Total Banners"
          value={stats.total}
          subtext="All promotional creatives"
          icon={ImageIcon}
          color="blue"
        />
        <StatCard
          title="Active Live Banners"
          value={stats.active}
          subtext="Visible across customer apps"
          icon={ImageIcon}
          color="emerald"
        />
        <StatCard
          title="Container Placements"
          value={stats.container}
          subtext="Logistics & shipping screens"
          icon={ImageIcon}
          color="teal"
        />
        <StatCard
          title="Marketing Popups"
          value={stats.popups}
          subtext="Homepage promo popups"
          icon={ImageIcon}
          color="amber"
        />
      </StatGrid>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Hero Banners Directory</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage promotional visuals, popup banners, and marketing assets
            </p>
          </div>
          {permissions?.create !== false && (
            <Button
              onClick={handleCreate}
              className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-medium text-xs px-4 py-2 shadow-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Banner
            </Button>
          )}
        </div>

        <DataTable
          data={banners}
          columns={columns}
          searchPlaceholder="Search banners by title or placement..."
          searchFields={["title", "banner_for", "banner_type", "language"]}
          filters={[]}
          actions={actions}
          onRefresh={refreshBanners}
          loading={loading}
          isLoadApi={false}
          emptyMessage="No banners found"
        />
      </div>

      {/* Edit / Create Dialog */}
      <BannerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        banner={selectedBanner}
        onSubmit={saveBanner}
        loading={submitting}
      />

      {/* Fullscreen Preview Lightbox */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-transparent">
            <img
              src={previewImage}
              alt="Enlarged Banner"
              className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BannersManagement;
