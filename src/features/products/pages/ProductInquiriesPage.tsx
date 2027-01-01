// src/features/products/pages/ProductInquiriesPage.tsx
import React, { useState, useMemo } from "react";
import { useProductInquiries } from "../hooks";
import { ProductInquiryItem } from "../types";
import { InquiryImagesModal, InquiryDescriptionModal } from "../components";
import { DataTable, DataTableColumn, DataTableAction, DataTableFilter } from "@/components/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SelectInput } from "@/components/form";
import { IMAGE } from "@/config/api.config";
import {
  MessageSquare,
  RefreshCw,
  Download,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  User,
  Package,
  Eye,
} from "lucide-react";

export const ProductInquiriesPage: React.FC = () => {
  const {
    inquiries,
    totalRecords,
    isLoading,
    isExporting,
    loadInquiries,
    updateStatus,
    exportInquiries,
    isUpdating,
  } = useProductInquiries();

  const [refreshKey, setRefreshKey] = useState(0);

  // Modals state
  const [imagesModalOpen, setImagesModalOpen] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [descModalOpen, setDescModalOpen] = useState(false);
  const [selectedDescription, setSelectedDescription] = useState<{
    text: string;
    customer?: string;
    product?: string;
  }>({ text: "" });

  const handleOpenImages = (images: string[]) => {
    setSelectedImages(images);
    setImagesModalOpen(true);
  };

  const handleOpenDescription = (item: ProductInquiryItem) => {
    setSelectedDescription({
      text: item.description || "",
      customer: item.customer_name || item.full_name,
      product: item.product_name,
    });
    setDescModalOpen(true);
  };

  const handleCloseInquiry = async (item: ProductInquiryItem) => {
    // Only pending inquiries can be moved to closed; closed inquiries cannot be reverted
    if (item.status === "Closed") return;
    await updateStatus({ inquiry_id: item.id, status: "Closed" });
    setRefreshKey((k) => k + 1);
  };

  // Filters
  const filters: DataTableFilter[] = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        options: [
          { label: "All Inquiries", value: "all" },
          { label: "Pending", value: "Pending" },
          { label: "Closed", value: "Closed" },
        ],
      },
    ],
    []
  );

  // Actions aligned with Product List Page button styles
  const actions: DataTableAction<ProductInquiryItem>[] = useMemo(
    () => [
      {
        icon: Eye,
        label: "View",
        onClick: (item) => handleOpenDescription(item),
        variant: "ghost",
        className:
          "hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-slate-200/80 shadow-2xs transition-all",
      },
      // {
      //   icon: CheckCircle2,
      //   label: "Close Inquiry",
      //   onClick: (item) => handleCloseInquiry(item),
      //   disabled: (item) => item.status === "Closed" || isUpdating,
      //   variant: "ghost",
      //   className:
      //     "hover:bg-emerald-50 text-emerald-600 hover:text-emerald-700 font-semibold px-2.5 py-1.5 h-auto text-xs rounded-lg border border-emerald-200/80 shadow-2xs transition-all disabled:opacity-40 disabled:pointer-events-none",
      // },
    ],
    [handleCloseInquiry, isUpdating]
  );

  // Columns
  const columns: DataTableColumn<ProductInquiryItem>[] = [
    {
      header: "Product",
      key: "product_name",
      align: "left",
      render: (item) => {
        const rawImg =
          item.product_image_1 ||
          (Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : null) ||
          (Array.isArray(item.inquiry_images) && item.inquiry_images.length > 0 ? item.inquiry_images[0] : null);

        const imgUrl = rawImg
          ? rawImg.startsWith("http")
            ? rawImg
            : IMAGE + rawImg
          : null;

        const code = item.inquiry_code || item.product_code;

        return (
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center">
              {imgUrl ? (
                <img
                  src={imgUrl}
                  alt={item.product_name || "Product"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Package className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <div className="min-w-0 max-w-[200px]">
              <p className="text-xs font-bold text-slate-900 truncate">
                {item.product_name || "Inquired Product"}
              </p>
              {code && (
                <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                  #{code}
                </p>
              )}
            </div>
          </div>
        );
      },
    },
    {
      header: "Customer",
      key: "customer_name",
      align: "left",
      render: (item) => {
        const phone =
          item.customer_mobileNumber
            ? `${item.customer_countryCode ? item.customer_countryCode + " " : ""}${item.customer_mobileNumber}`
            : item.mobile;
        const email = item.customer_email || item.email;

        return (
          <div className="space-y-0.5 max-w-[180px]">
            <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900 truncate">
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{item.customer_name || item.full_name || "Guest Customer"}</span>
            </div>
            {email && (
              <p className="text-[11px] text-slate-500 truncate">{email}</p>
            )}
            {phone && (
              <p className="text-[11px] text-slate-600 font-mono">{phone}</p>
            )}
          </div>
        );
      },
    },
    {
      header: "Quantity",
      key: "quantity",
      align: "center",
      render: (item) => (
        <span className="text-xs font-bold text-slate-900 px-2 py-0.5 bg-slate-100 rounded-md">
          {item.quantity ?? "1"}
        </span>
      ),
    },
    {
      header: "Payment",
      key: "total_amount",
      align: "center",
      render: (item) => {
        const amount = item.total_amount || item.transaction_details?.total_amount;
        const currency = item.currency || item.transaction_details?.currency || "XOF";
        if (!amount) {
          return <span className="text-slate-400 text-xs italic">—</span>;
        }
        return (
          <div className="space-y-0.5 text-center">
            <span className="text-xs font-bold text-slate-900 font-mono">
              {amount} {currency}
            </span>
            {item.reference_id && (
              <p className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">
                {item.reference_id}
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: "Photos",
      key: "images",
      align: "center",
      render: (item) => {
        const imagesList = Array.isArray(item.images) && item.images.length > 0
          ? item.images
          : Array.isArray(item.inquiry_images)
            ? item.inquiry_images
            : [];

        if (imagesList.length === 0) {
          return <span className="text-[11px] text-slate-400 italic">None</span>;
        }

        return (
          <button
            type="button"
            onClick={() => handleOpenImages(imagesList)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors shadow-2xs"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{imagesList.length} {imagesList.length === 1 ? "Photo" : "Photos"}</span>
          </button>
        );
      },
    },
    {
      header: "Message",
      key: "description",
      align: "left",
      render: (item) => {
        const text = item.description || "";
        if (!text.trim()) {
          return <span className="text-slate-400 text-xs italic">—</span>;
        }

        const isLong = text.length > 50;
        return (
          <div className="max-w-[200px]">
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {text}
            </p>
            {isLong && (
              <button
                type="button"
                onClick={() => handleOpenDescription(item)}
                className="text-[11px] text-orange-600 hover:underline font-semibold mt-0.5"
              >
                Read more
              </button>
            )}
          </div>
        );
      },
    },
    {
      header: "Status",
      key: "status",
      align: "center",
      render: (item) => {
        const isPending = (item.status || "").toLowerCase() === "pending";
        return (
          <div className="flex justify-center">
            <SelectInput
              value={item.status || "Pending"}
              disabled={isUpdating}
              onChange={(val) => {
                const nextStatus = String(val ?? "");
                if (nextStatus && nextStatus !== item.status) {
                  updateStatus({ inquiry_id: item.id, status: nextStatus });
                }
              }}
              options={[
                { value: "Pending", label: "Pending" },
                { value: "Closed", label: "Closed" },
              ]}
              triggerClassName={`w-[110px] h-7 px-2.5 rounded-full text-[11px] font-bold border ${
                isPending
                  ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
              }`}
            />
          </div>
        );
      },
    },
    {
      header: "Date",
      key: "created_at",
      align: "center",
      render: (item) => (
        <span className="text-[11px] text-slate-500 whitespace-nowrap">
          {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-orange-600" />
            <span>Product Inquiries</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage customer product requests, quote questions, and inquiries
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="h-9 px-3 rounded-xl border-slate-200 shadow-2xs gap-1.5 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => exportInquiries()}
            disabled={totalRecords === 0 || isExporting}
            className="h-9 px-3.5 text-xs font-semibold rounded-xl border border-green-200 bg-green-50 hover:bg-green-100 text-green-700 hover:text-green-800 shadow-2xs gap-1.5 transition-all flex items-center disabled:opacity-60"
          >
            {isExporting ? (
              <RefreshCw className="w-3.5 h-3.5 mr-1 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 mr-1 text-green-600" />
            )}
            <span>{isExporting ? "Exporting..." : "Export Excel"}</span>
            {totalRecords > 0 && !isExporting && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-green-700 text-white rounded-full leading-none">
                {totalRecords}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Modernized DataTable */}
      <DataTable
        data={inquiries}
        columns={columns}
        searchPlaceholder="Search customer, product name, or code..."
        searchFields={["product_name", "product_code", "customer_name", "full_name", "email", "mobile"]}
        actions={actions}
        filters={filters}
        loading={isLoading}
        isLoadApi={true}
        syncWithUrl={true}
        onDataLoad={loadInquiries}
        refreshTrigger={refreshKey}
        onRefresh={() => setRefreshKey((k) => k + 1)}
        totalRecords={totalRecords}
        searchDebounceTime={400}
        itemsPerPage={10}
        emptyMessage="No customer inquiries found"
      />

      {/* Photo Lightbox Modal */}
      <InquiryImagesModal
        open={imagesModalOpen}
        onOpenChange={setImagesModalOpen}
        images={selectedImages}
      />

      {/* Description Reader Modal */}
      <InquiryDescriptionModal
        open={descModalOpen}
        onOpenChange={setDescModalOpen}
        description={selectedDescription.text}
        customerName={selectedDescription.customer}
        productName={selectedDescription.product}
      />
    </div>
  );
};

export default ProductInquiriesPage;
