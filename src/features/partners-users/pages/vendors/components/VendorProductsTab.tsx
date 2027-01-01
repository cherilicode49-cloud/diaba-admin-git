import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  Filter,
  Eye,
  ChevronUp,
  Package,
  Table as TableIcon,
  LayoutGrid,
} from "lucide-react";
import { TablePagination } from "@/components/table";
import { IMAGE } from "@/config/api.config";
import { AnalyticsData } from "./types";
import { ProductModelsViewer } from "./ProductModelsViewer";

interface VendorProductsTabProps {
  productData: any[];
  analytics: AnalyticsData;
  serverTotalRecords?: number;
  serverTotalPages?: number;
  serverCurrentPage?: number;
  serverPageSize?: number;
  onServerPageChange?: (page: number) => void;
  onServerPageSizeChange?: (size: number) => void;
}

const resolveImageUrl = (path?: string | null): string => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) {
    return path.replace(/^http:\/\//i, "https://");
  }
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${IMAGE}${clean}`;
};

export const VendorProductsTab: React.FC<VendorProductsTabProps> = ({
  productData,
  analytics,
  serverTotalRecords,
  serverTotalPages,
  serverCurrentPage,
  serverPageSize,
  onServerPageChange,
  onServerPageSizeChange,
}) => {
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [subcategoryFilter, setSubcategoryFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [productViewMode, setProductViewMode] = useState<"table" | "grid">(
    "table",
  );
  const [productPage, setProductPage] = useState<number>(1);
  const productsPerPage = 8;

  const filteredProducts = useMemo(() => {
    return productData?.filter((product) => {
      const matchesSearch =
        product?.product_name
          ?.toLowerCase()
          .includes(productSearchTerm.toLowerCase()) ||
        product?.product_code
          ?.toLowerCase()
          .includes(productSearchTerm.toLowerCase());
      const matchesCategory =
        categoryFilter === "all" || product?.category_name === categoryFilter;
      const matchesSubcategory =
        subcategoryFilter === "all" ||
        product?.subcategory_name === subcategoryFilter;
      const matchesStatus =
        statusFilter === "all" || product?.status === statusFilter;
      return (
        matchesSearch && matchesCategory && matchesSubcategory && matchesStatus
      );
    });
  }, [
    productData,
    productSearchTerm,
    categoryFilter,
    subcategoryFilter,
    statusFilter,
  ]);

  const totalProductPages = Math.ceil(
    (filteredProducts?.length || 0) / productsPerPage,
  );
  const paginatedProducts = useMemo(() => {
    const start = (productPage - 1) * productsPerPage;
    return (filteredProducts || []).slice(start, start + productsPerPage);
  }, [filteredProducts, productPage]);

  useEffect(() => {
    setProductPage(1);
  }, [productSearchTerm, categoryFilter, subcategoryFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* ── SEARCH & FILTER TOOLBAR ── */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by name or code..."
              value={productSearchTerm}
              onChange={(e) => setProductSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50/70 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400 transition-colors"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center justify-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              showFilters ||
              categoryFilter !== "all" ||
              subcategoryFilter !== "all" ||
              statusFilter !== "all"
                ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filters</span>
            {(categoryFilter !== "all" ||
              subcategoryFilter !== "all" ||
              statusFilter !== "all") && (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>

        {/* Collapsible Filter Dropdowns */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400"
              >
                <option value="all">All Categories</option>
                {analytics.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Subcategory
              </label>
              <select
                value={subcategoryFilter}
                onChange={(e) => setSubcategoryFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400"
              >
                <option value="all">All Subcategories</option>
                {analytics.subcategories.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-400"
              >
                <option value="all">All Statuses</option>
                {[
                  ...new Set(
                    (productData || [])
                      .map((p) => p?.status)
                      .filter(Boolean),
                  ),
                ].map((statusVal) => (
                  <option key={statusVal} value={statusVal}>
                    {statusVal}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 flex justify-end pt-1">
              <button
                onClick={() => {
                  setCategoryFilter("all");
                  setSubcategoryFilter("all");
                  setStatusFilter("all");
                }}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-xs font-semibold"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Product List */}
      <div className="space-y-4">
        {paginatedProducts.map((product) => {
          const isSelected = selectedProduct === product.id;
          const totalModelsCount = product?.model_data?.length || 0;
          const totalVariantsCount = (product?.model_data || []).reduce(
            (sum: number, m: any) => sum + (m.variant_data?.length || 0),
            0,
          );

          return (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all duration-200 hover:border-slate-300"
            >
              {/* ── Product Header ── */}
              <div className="p-4 sm:p-5 bg-slate-50/60 border-b border-slate-100">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Thumbnail & Info */}
                  <div className="flex items-center space-x-3.5">
                    {product.product_image_1 ? (
                      <img
                        src={resolveImageUrl(product.product_image_1)}
                        alt={product.product_name}
                        className="w-14 h-14 rounded-xl object-cover border border-slate-200/80 bg-white flex-shrink-0 shadow-2xs"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl border border-slate-200/80 bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-400">
                        <Package className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">
                          {product.product_name}
                        </h3>
                        {product.product_verification && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                              product.product_verification.toLowerCase() === "approved"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                                : product.product_verification.toLowerCase() === "rejected"
                                  ? "bg-rose-50 text-rose-700 border-rose-200/60"
                                  : "bg-amber-50 text-amber-700 border-amber-200/60"
                            }`}
                          >
                            {product.product_verification.toLowerCase() === "approved"
                              ? "Verified"
                              : product.product_verification}
                          </span>
                        )}
                        {product.status && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                              product.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200/60"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {product.status}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2.5 text-xs text-slate-500 flex-wrap">
                        <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[10px] text-slate-600">
                          {product.product_code}
                        </span>
                        {product.category_name && (
                          <span>{product.category_name}</span>
                        )}
                        {product.subcategory_name && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span>{product.subcategory_name}</span>
                          </>
                        )}
                        {(product.min_price || product.max_price) && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="font-semibold text-slate-800">
                              {product.min_price === product.max_price
                                ? `${product.min_price}`
                                : `${product.min_price} - ${product.max_price}`}
                            </span>
                          </>
                        )}
                        {product.available_quantity && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span>Qty: {product.available_quantity}</span>
                          </>
                        )}
                        {product.min_order_quantity && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span>MOQ: {product.min_order_quantity}</span>
                          </>
                        )}
                        <span className="text-slate-300">•</span>
                        <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 text-[10px]">
                          {totalModelsCount} Models · {totalVariantsCount} Variants
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: View Switcher & Toggle */}
                  <div className="flex items-center gap-2.5 self-end lg:self-center">
                    {isSelected && (
                      <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/60">
                        <button
                          onClick={() => setProductViewMode("table")}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                            productViewMode === "table"
                              ? "bg-white text-slate-900 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <TableIcon className="w-3.5 h-3.5" />
                          <span>Table</span>
                        </button>
                        <button
                          onClick={() => setProductViewMode("grid")}
                          className={`flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-all ${
                            productViewMode === "grid"
                              ? "bg-white text-slate-900 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          <span>Grid</span>
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() =>
                        setSelectedProduct(isSelected ? null : product.id)
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1.5 shadow-xs ${
                        isSelected
                          ? "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Collapse</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>
                            View Models & Variants ({totalModelsCount})
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* ── Expanded Models / Variants Content ── */}
              {isSelected && (
                <div className="p-4 sm:p-5 bg-white border-t border-slate-100">
                  <ProductModelsViewer
                    product={product}
                    analytics={analytics}
                    viewMode={productViewMode}
                    onViewModeChange={setProductViewMode}
                  />
                </div>
              )}
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="text-center py-16 text-slate-400 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs">
            <Package className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-sm font-medium">
              No products found matching filters
            </p>
          </div>
        )}

        {(onServerPageChange ? (serverTotalPages || 1) > 1 : totalProductPages > 1) && (
          <div className="mt-6 pt-4 border-t border-slate-200/80">
            <TablePagination
              currentPage={onServerPageChange ? (serverCurrentPage || 1) : productPage}
              totalPages={onServerPageChange ? (serverTotalPages || 1) : totalProductPages}
              totalRecords={onServerPageChange ? (serverTotalRecords || 0) : filteredProducts.length}
              pageSize={onServerPageChange ? (serverPageSize || 10) : productsPerPage}
              pageSizeOptions={onServerPageChange ? [10, 20, 50, 100] : [8, 16, 24, 48]}
              onPageChange={(p) =>
                onServerPageChange ? onServerPageChange(p) : setProductPage(p)
              }
              onPageSizeChange={(s) =>
                onServerPageSizeChange ? onServerPageSizeChange(s) : undefined
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};
