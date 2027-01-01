import React, { useState, useMemo } from "react";
import { Package, Search, LayoutGrid, Table as TableIcon } from "lucide-react";
import DataTable, { DataTableColumn, TablePagination } from "@/components/table";
import { IMAGE } from "@/config/api.config";
import { AnalyticsData, formatCFA } from "./types";

const resolveImageUrl = (path?: string | null): string => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) {
    return path.replace(/^http:\/\//i, "https://");
  }
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${IMAGE}${clean}`;
};

interface ProductModelsViewerProps {
  product: any;
  analytics: AnalyticsData;
  viewMode: "table" | "grid";
  onViewModeChange: (mode: "table" | "grid") => void;
}

export const ProductModelsViewer: React.FC<ProductModelsViewerProps> = ({
  product,
  analytics,
  viewMode,
  onViewModeChange,
}) => {
  const [gridPage, setGridPage] = useState(1);
  const [gridPageSize, setGridPageSize] = useState(8);
  const [gridSearch, setGridSearch] = useState("");

  const modelVariants = useMemo(() => {
    if (!product?.model_data) return [];
    const list: any[] = [];
    product.model_data.forEach((model: any, mIdx: number) => {
      const variants =
        model.variant_data?.length > 0
          ? model.variant_data
          : [
              {
                id: `placeholder-${model.id}`,
                name: model.model_name || `Model #${mIdx + 1}`,
                price: 0,
                image: model.image,
                vendor_data: { price: 0, status: "Active" },
              },
            ];

      variants.forEach((variant: any, vIdx: number) => {
        const profitMargin =
          parseFloat(variant.price || 0) -
          parseFloat(variant.vendor_data?.price || 0);
        const profitMarginPercent =
          parseFloat(variant.price || 0) > 0
            ? (profitMargin / parseFloat(variant.price)) * 100
            : 0;
        const salesData =
          analytics.orderAnalytics?.variantSales?.[variant.id] || {
            quantity: 0,
            revenue: 0,
          };
        const imgUrl = variant.image || model.image;
        const modelLabel =
          model.model_name?.trim() || model.name?.trim() || `Model #${mIdx + 1}`;
        const variantLabel = variant.name?.trim() || "";

        list.push({
          id: `${model.id}-${variant.id || vIdx}`,
          modelId: model.id,
          variantId: variant.id,
          modelName: modelLabel,
          variantName: variantLabel,
          image: imgUrl,
          customerPrice: parseFloat(variant.price || 0),
          vendorPrice: parseFloat(variant.vendor_data?.price || 0),
          profitMargin,
          profitMarginPercent,
          soldQuantity: salesData.quantity,
          status: variant.vendor_data?.status || "Active",
        });
      });
    });
    return list;
  }, [product, analytics]);

  const columns: DataTableColumn[] = useMemo(
    () => [
      {
        header: "Preview",
        width: "75px",
        align: "center",
        render: (item: any) => (
          <div className="flex items-center justify-center py-1">
            <img
              src={resolveImageUrl(item.image)}
              alt={item.variantName || item.modelName}
              className="w-12 h-12 rounded-xl object-contain border border-slate-200/80 bg-slate-50 p-1 shadow-2xs"
            />
          </div>
        ),
      },
      {
        header: "Model / Variant",
        key: "modelName",
        align: "left",
        render: (item: any) => (
          <div className="py-1">
            <p className="font-bold text-slate-900 text-sm">
              {item.modelName}
            </p>
            {item.variantName && item.variantName !== item.modelName && (
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                {item.variantName}
              </p>
            )}
          </div>
        ),
      },
      {
        header: "Customer Price",
        key: "customerPrice",
        align: "right",
        render: (item: any) => (
          <span className="font-bold text-slate-900 text-sm tabular-nums">
            {formatCFA(item.customerPrice)}
          </span>
        ),
      },
      {
        header: "Vendor Cost",
        key: "vendorPrice",
        align: "right",
        render: (item: any) => (
          <span className="text-slate-600 text-sm tabular-nums font-medium">
            {formatCFA(item.vendorPrice)}
          </span>
        ),
      },
      {
        header: "Profit / Unit",
        key: "profitMargin",
        align: "right",
        render: (item: any) => (
          <span className="font-bold text-emerald-600 text-sm tabular-nums">
            {formatCFA(item.profitMargin)}
          </span>
        ),
      },
      {
        header: "Margin %",
        key: "profitMarginPercent",
        align: "right",
        render: (item: any) => (
          <div className="flex items-center justify-end space-x-2.5">
            <span
              className={`font-bold text-sm tabular-nums ${
                item.profitMarginPercent > 50
                  ? "text-emerald-600"
                  : item.profitMarginPercent > 30
                    ? "text-amber-600"
                    : "text-red-500"
              }`}
            >
              {item.profitMarginPercent.toFixed(1)}%
            </span>
            <div className="w-14 bg-slate-100 rounded-full h-1.5 hidden sm:block">
              <div
                className={`h-1.5 rounded-full ${
                  item.profitMarginPercent > 50
                    ? "bg-emerald-500"
                    : item.profitMarginPercent > 30
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
                style={{
                  width: `${Math.min(item.profitMarginPercent, 100)}%`,
                }}
              />
            </div>
          </div>
        ),
      },
      {
        header: "Sold Units",
        key: "soldQuantity",
        align: "right",
        render: (item: any) => (
          <span className="font-semibold text-slate-800 text-sm tabular-nums">
            {item.soldQuantity} units
          </span>
        ),
      },
      {
        header: "Status",
        key: "status",
        align: "center",
        width: "110px",
        render: (item: any) => (
          <span
            className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              item.status === "Active"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {item.status}
          </span>
        ),
      },
    ],
    [],
  );

  const switcherControls = (
    <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/60">
      <button
        onClick={() => onViewModeChange("table")}
        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
          viewMode === "table"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <TableIcon className="w-3.5 h-3.5" />
        <span>Table</span>
      </button>
      <button
        onClick={() => onViewModeChange("grid")}
        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
          viewMode === "grid"
            ? "bg-white text-slate-900 shadow-2xs"
            : "text-slate-600 hover:text-slate-900"
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" />
        <span>Grid</span>
      </button>
    </div>
  );

  if (modelVariants.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400">
        <Package className="w-8 h-8 mx-auto mb-2 text-slate-300" />
        <p className="text-sm font-medium">
          No models or variants available for this product
        </p>
      </div>
    );
  }

  if (viewMode === "table") {
    return (
      <div className="w-full">
        <DataTable
          data={modelVariants}
          columns={columns}
          itemsPerPage={10}
          searchPlaceholder="Search models or variants..."
          searchFields={["modelName", "variantName"]}
          headerRightContent={switcherControls}
          emptyMessage="No matching models or variants"
        />
      </div>
    );
  }

  // Grid View with Search & Pagination
  const filteredGrid = modelVariants.filter((item) => {
    if (!gridSearch) return true;
    const q = gridSearch.toLowerCase();
    return (
      item.modelName.toLowerCase().includes(q) ||
      item.variantName.toLowerCase().includes(q)
    );
  });

  const totalGridPages = Math.ceil(filteredGrid.length / gridPageSize);
  const paginatedGrid = filteredGrid.slice(
    (gridPage - 1) * gridPageSize,
    gridPage * gridPageSize,
  );

  return (
    <div className="space-y-4">
      {/* Grid Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pb-3 border-b border-slate-100 gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search models or variants..."
            value={gridSearch}
            onChange={(e) => {
              setGridSearch(e.target.value);
              setGridPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
        </div>
        {switcherControls}
      </div>

      {/* Grid Cards (4-column responsive) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {paginatedGrid.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col hover:border-slate-300 transition-all group"
          >
            {/* Image Header */}
            <div className="h-36 w-full bg-slate-50/70 p-3 flex items-center justify-center border-b border-slate-100 relative">
              <img
                src={resolveImageUrl(item.image)}
                alt={item.variantName || item.modelName}
                className="h-full max-w-full object-contain transition-transform group-hover:scale-105"
              />
              <span
                className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold border ${
                  item.status === "Active"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {item.status}
              </span>
            </div>

            {/* Card Body */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <p
                  className="text-sm font-bold text-slate-900 truncate"
                  title={item.modelName}
                >
                  {item.modelName}
                </p>
                {item.variantName && item.variantName !== item.modelName && (
                  <p
                    className="text-xs text-slate-500 font-medium truncate mt-0.5"
                    title={item.variantName}
                  >
                    {item.variantName}
                  </p>
                )}
              </div>

              {/* Price Metrics Grid */}
              <div className="space-y-1.5 bg-slate-50/80 p-3 rounded-xl text-xs border border-slate-100">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Customer:</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {formatCFA(item.customerPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Vendor:</span>
                  <span className="text-slate-700 font-semibold">
                    {formatCFA(item.vendorPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-slate-200/60">
                  <span className="text-purple-600 font-semibold">Profit:</span>
                  <span className="font-bold text-emerald-600 text-sm">
                    {formatCFA(item.profitMargin)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Sold:</span>
                  <span className="text-slate-800 font-semibold">
                    {item.soldQuantity} units
                  </span>
                </div>
              </div>

              {/* Margin Bar */}
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-500 font-medium">
                    Profit Margin
                  </span>
                  <span
                    className={`font-bold ${
                      item.profitMarginPercent > 50
                        ? "text-emerald-600"
                        : item.profitMarginPercent > 30
                          ? "text-amber-600"
                          : "text-red-500"
                    }`}
                  >
                    {item.profitMarginPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${
                      item.profitMarginPercent > 50
                        ? "bg-emerald-500"
                        : item.profitMarginPercent > 30
                          ? "bg-amber-500"
                          : "bg-red-500"
                    }`}
                    style={{
                      width: `${Math.min(item.profitMarginPercent, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grid Pagination */}
      <TablePagination
        currentPage={gridPage}
        totalPages={totalGridPages}
        totalRecords={filteredGrid.length}
        pageSize={gridPageSize}
        pageSizeOptions={[8, 12, 24, 48]}
        onPageChange={(p) => setGridPage(p)}
        onPageSizeChange={(s) => {
          setGridPageSize(s);
          setGridPage(1);
        }}
      />
    </div>
  );
};
