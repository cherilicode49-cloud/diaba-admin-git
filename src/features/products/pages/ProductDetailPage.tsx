// src/features/products/pages/ProductDetailPage.tsx
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useProductDetail, useProductMutations } from "../hooks";
import { ProductStatusBadge, ProductVerificationBadge } from "../components";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Truck,
  Package,
  Box,
  Globe,
  Tag,
  DollarSign,
  Layers,
  Sliders,
  CalendarClock,
  Video,
  ExternalLink,
  Loader2,
  Info,
} from "lucide-react";

interface ProductDetailPageProps {
  basePath?: string;
  userRole?: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  basePath = "/dashboard/admin/product",
  userRole = "admin",
}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: detailResponse, isLoading, refetch } = useProductDetail(id);
  const { deleteProduct, updateVerification, isDeleting } = useProductMutations();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading product details...</p>
      </div>
    );
  }

  const product = detailResponse?.data;
  const models = detailResponse?.models || [];

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(basePath);
    }
  };

  if (!product) {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <p className="text-base font-bold text-slate-800">Product not found</p>
        <p className="text-xs text-slate-500">The requested product could not be loaded or has been deleted.</p>
        <Button onClick={handleBack} variant="outline" size="sm">
          Return to Products List
        </Button>
      </div>
    );
  }

  // Collect all valid gallery images (1-8)
  const galleryImages: string[] = [];
  for (let slot = 1; slot <= 8; slot++) {
    const key = `product_image_${slot}` as keyof typeof product;
    const imgUrl = product[key];
    if (typeof imgUrl === "string" && imgUrl.trim().length > 0) {
      galleryImages.push(imgUrl.replace(/^http:\/\//i, "https://"));
    }
  }

  // Parse specifications
  let specifications: any[] = [];
  if (Array.isArray(product.other_specification)) {
    specifications = product.other_specification;
  } else if (typeof product.other_specification === "string") {
    try {
      specifications = JSON.parse(product.other_specification);
    } catch {
      specifications = [];
    }
  }

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteProduct(id);
      handleBack();
    } catch {
      // Toast notifications handled by React Query
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    await updateVerification({ id, product_verification: "Approved" });
    refetch();
  };

  const handleReject = async () => {
    if (!id) return;
    await updateVerification({ id, product_verification: "Rejected" });
    refetch();
  };

  return (
    <div className="space-y-6 pb-16">
      {/* ── Top Header & Actions ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-200/90">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBack}
            className="h-9 w-9 p-0 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 shadow-2xs"
            title="Back to products list"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="hover:text-slate-800 cursor-pointer" onClick={handleBack}>
                Products
              </span>
              <span>/</span>
              <span className="text-slate-700 font-semibold">{product.category_name || "Catalog"}</span>
              {product.subcategory_name && (
                <>
                  <span>/</span>
                  <span className="text-slate-500">{product.subcategory_name}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mt-1">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {product.product_name}
              </h1>
              {product.product_code && (
                <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono text-xs font-bold text-slate-700 border border-slate-200">
                  #{product.product_code}
                </span>
              )}
              <ProductStatusBadge status={product.status} />
              <ProductVerificationBadge status={product.product_verification} />
            </div>
          </div>
        </div>

        {/* Action Buttons: Edit, Delete, Approval */}
        <div className="flex items-center gap-2.5">
          {userRole !== "vendor" && product.product_verification === "Pending" && (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleReject}
                className="h-9 px-3 text-xs font-semibold rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50 gap-1.5"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Reject</span>
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={handleApprove}
                className="h-9 px-3 text-xs font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 gap-1.5 shadow-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve</span>
              </Button>
            </>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDeleteConfirmOpen(true)}
            className="h-9 px-3 text-xs font-semibold rounded-xl border-slate-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 gap-1.5 shadow-2xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => navigate(`${basePath}/edit/${id}`)}
            className="h-9 px-4 text-xs font-bold rounded-xl bg-orange-600 text-white hover:bg-orange-700 shadow-xs gap-1.5 transition-all"
          >
            <Edit className="w-3.5 h-3.5" />
            <span>Edit Product</span>
          </Button>
        </div>
      </div>

      {/* ── 2-Column Showcase Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Visual Showcase (~68% width: 8 of 12 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Image Gallery Showcase */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-4">
            <div className="relative aspect-video sm:aspect-[16/9] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
              {galleryImages.length > 0 ? (
                <img
                  src={galleryImages[activeImageIdx] || galleryImages[0]}
                  alt={product.product_name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400">
                  <Package className="w-12 h-12 mb-2 stroke-1" />
                  <p className="text-xs">No product images uploaded</p>
                </div>
              )}
            </div>

            {/* Thumbnails row */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 custom-scrollbar">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${activeImageIdx === idx
                      ? "border-orange-600 ring-2 ring-orange-500/20 shadow-xs scale-105"
                      : "border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100"
                      }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Overview & Bilingual Descriptions */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 pb-2 border-b border-slate-100">
              Product Overview & Descriptions
            </h2>

            <div className="space-y-4">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                  Description (English)
                </span>
                <div
                  className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 prose prose-xs max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: product.description || "<em>No English description provided.</em>",
                  }}
                />
              </div>

              {product.description_french && (
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Description (French)
                  </span>
                  <div
                    className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-200/70 prose prose-xs max-w-none"
                    dangerouslySetInnerHTML={{
                      __html: product.description_french,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 3. Pure Read-Only Models & Variants Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <Package className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Models & Variants ({models.length} Models)
                </h2>
              </div>
              <span className="text-xs text-slate-500">Read-Only Showcase</span>
            </div>

            {models.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">No models configured for this product.</p>
            ) : (
              <div className="space-y-5">
                {models.map((model, mIdx) => (
                  <div
                    key={model.id || mIdx}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/40 p-4 space-y-3"
                  >
                    {/* Model Info Header */}
                    <div className="flex items-center gap-3 pb-2 border-b border-slate-200/70">
                      {model.model_image || model.image ? (
                        <img
                          src={model.model_image || model.image || ""}
                          alt={model.model_name || model.name}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                      )}

                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {model.model_name || model.name}
                        </h3>
                        {model.model_name_french && (
                          <span className="text-xs text-slate-500 italic block">
                            {model.model_name_french}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Variants Table under this Model */}
                    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                      <table className="w-full text-xs text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                          <tr>
                            <th className="py-2.5 px-3">Variant</th>
                            <th className="py-2.5 px-3">Selling Price</th>
                            <th className="py-2.5 px-3">Wholesale / Vendor Cost</th>
                            <th className="py-2.5 px-3">Vendor</th>
                            <th className="py-2.5 px-3">Dimensions (L×W×H)</th>
                            <th className="py-2.5 px-3">Carton (L×W×H)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(model.variants || []).map((variant, vIdx) => {
                            const vendorInfo = variant.vendor_list?.[0];
                            return (
                              <tr key={variant.id || vIdx} className="hover:bg-slate-50/60">
                                <td className="py-2.5 px-3 font-medium text-slate-900">
                                  <div className="flex items-center gap-2">
                                    {variant.image && (
                                      <img
                                        src={variant.image}
                                        alt={variant.name}
                                        className="w-7 h-7 rounded object-cover border border-slate-200 shrink-0"
                                      />
                                    )}
                                    <div>
                                      <span>{variant.name}</span>
                                      {variant.variant_name_french && (
                                        <span className="text-[11px] text-slate-400 block italic">
                                          {variant.variant_name_french}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 font-bold text-emerald-700">
                                  <div>${Number(variant.price || 0).toFixed(2)}</div>
                                  {Array.isArray((variant as any).price_tiers) &&
                                    (variant as any).price_tiers.length > 0 && (
                                      <div className="mt-1.5 flex flex-col gap-1">
                                        {(variant as any).price_tiers.map(
                                          (tier: any, tIdx: number) => (
                                            <span
                                              key={tier.id ?? tIdx}
                                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200/80 text-[10px] font-semibold text-emerald-800 w-fit"
                                            >
                                              <span>
                                                {tier.min_quantity}
                                                {tier.max_quantity
                                                  ? `–${tier.max_quantity}`
                                                  : "+"}
                                                :
                                              </span>
                                              <span className="font-bold">
                                                ${Number(tier.price || 0).toFixed(2)}
                                              </span>
                                            </span>
                                          )
                                        )}
                                      </div>
                                    )}
                                </td>
                                <td className="py-2.5 px-3 text-slate-700">
                                  {vendorInfo ? (
                                    <span className="font-semibold text-slate-900">
                                      ${Number(vendorInfo.price || 0).toFixed(2)}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">-</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-slate-700">
                                  {vendorInfo?.vendor ? (
                                    <div className="min-w-0">
                                      <span className="text-[11px] font-medium text-slate-700 block">
                                        {vendorInfo.vendor.vendor_name || "Supplier"}
                                      </span>
                                      {vendorInfo.vendor.email && (
                                        <a
                                          href={`mailto:${vendorInfo.vendor.email}`}
                                          className="text-[10px] text-slate-700 hover:text-indigo-600 hover:underline block truncate"
                                        >
                                          {vendorInfo.vendor.email}
                                        </a>
                                      )}
                                      {vendorInfo.vendor.phone_number && (
                                        <a
                                          href={`tel:${vendorInfo.vendor.phone_number}`}
                                          className="text-[10px] text-slate-700 hover:text-indigo-600 hover:underline block"
                                        >
                                          {vendorInfo.vendor.phone_number}
                                        </a>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-slate-400">-</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">
                                  {variant.length || variant.width || variant.height
                                    ? `${variant.length || 0}×${variant.width || 0}×${variant.height || 0} cm`
                                    : "Default"}
                                  {variant.weight ? (
                                    <span className="block text-[10px] text-slate-400 font-sans">
                                      {variant.weight} kg
                                    </span>
                                  ) : null}
                                </td>
                                <td className="py-2.5 px-3 text-slate-600 font-mono text-[11px]">
                                  {variant.carton_length || variant.carton_width || variant.carton_height
                                    ? `${variant.carton_length || 0}×${variant.carton_width || 0}×${variant.carton_height || 0} cm`
                                    : "Default"}
                                  {variant.carton_weight ? (
                                    <span className="block text-[10px] text-slate-400 font-sans">
                                      {variant.carton_weight} kg
                                    </span>
                                  ) : null}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Specifications Table */}
          {specifications.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Sliders className="w-4 h-4 text-teal-600" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Technical Specifications
                </h2>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <tr>
                      <th className="py-2.5 px-4 w-1/3">Feature / Parameter</th>
                      <th className="py-2.5 px-4 w-2/3">Specification Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {specifications.map((spec, sIdx) => (
                      <tr key={sIdx} className="hover:bg-slate-50/50">
                        <td className="py-2.5 px-4 font-semibold text-slate-800">
                          {spec.key}
                          {spec.key_french && (
                            <span className="text-[11px] text-slate-400 font-normal block italic">
                              {spec.key_french}
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700 font-medium">
                          {spec.value}
                          {spec.value_french && (
                            <span className="text-[11px] text-slate-400 block italic">
                              {spec.value_french}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Telemetry & Parameters (~32% width: 4 of 12 cols) */}
        <div className="lg:col-span-4 space-y-6 sticky top-4">
          {/* Pricing & Commercials Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              Commercials & Pricing
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Base Selling Price</span>
                <span className="font-bold text-slate-900 text-sm">
                  ${Number(product.price || 0).toFixed(2)}
                </span>
              </div>

              {Number(product.discount) > 0 && (
                <div className="flex items-center justify-between text-rose-600">
                  <span className="font-medium">Discount</span>
                  <span className="font-semibold">-{product.discount}%</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-700 font-bold">Final Customer Price</span>
                <span className="font-extrabold text-emerald-600 text-base">
                  ${Number(product.final_price || product.price || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Stock & Inventory */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Layers className="w-3.5 h-3.5 text-slate-500" />
              Inventory & Purchase Limits
            </h2>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Total Stock</span>
                <span className="font-bold text-slate-900 text-sm">{product.quantity || "0"}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Available</span>
                <span className="font-bold text-slate-900 text-sm">{product.available_quantity || "0"}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Min Order (MOQ)</span>
                <span className="font-semibold text-slate-800">{product.min_order_quantity || "1"}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-slate-400 block text-[11px]">Max Order Limit</span>
                <span className="font-semibold text-slate-800">{product.max_order_quantity || "Unlimited"}</span>
              </div>
            </div>
          </div>

          {/* Shipping & Dimensions Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <Truck className="w-3.5 h-3.5 text-blue-600" />
              Logistics & Packaging
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Shipping Mode</span>
                <span className="font-semibold text-slate-900">{product.shipping_via || "By Ship"}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500">Unit of Measure</span>
                <span className="font-semibold text-slate-900 uppercase">{product.unit_of_measure || "Carton"}</span>
              </div>

              {/* Delays (only shown if configured) */}
              {(Boolean(product.delay_days_air) ||
                Boolean(product.delay_days_ship) ||
                Boolean(product.delay_days_express)) && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                      Transit Estimates
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                      <div className="p-1.5 rounded bg-slate-50 border border-slate-200">
                        <span className="text-slate-400 block text-[10px]">Air</span>
                        <span className="font-bold text-slate-800">
                          {product.delay_days_air ? `${product.delay_days_air}d` : "-"}
                        </span>
                      </div>
                      <div className="p-1.5 rounded bg-slate-50 border border-slate-200">
                        <span className="text-slate-400 block text-[10px]">Ship</span>
                        <span className="font-bold text-slate-800">
                          {product.delay_days_ship ? `${product.delay_days_ship}d` : "-"}
                        </span>
                      </div>
                      <div className="p-1.5 rounded bg-slate-50 border border-slate-200">
                        <span className="text-slate-400 block text-[10px]">Express</span>
                        <span className="font-bold text-slate-800">
                          {product.delay_days_express ? `${product.delay_days_express}d` : "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

              {/* Dimensions */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Single Item Size
                </span>
                <p className="font-mono text-slate-700">
                  {product.length || 0} × {product.width || 0} × {product.height || 0} cm
                  {product.weight && ` • ${product.weight} kg`}
                </p>
              </div>

              {/* Carton Dimensions */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  Outer Carton Size
                </span>
                <p className="font-mono text-slate-700">
                  {product.carton_length || 0} × {product.carton_width || 0} × {product.carton_height || 0} cm
                  {product.carton_weight && ` • ${product.carton_weight} kg`}
                </p>
              </div>
            </div>
          </div>

          {/* Availability, Origin & Tags Card */}
          {((Array.isArray((product as any).available_country_names) &&
            (product as any).available_country_names.length > 0) ||
            (product as any).country_of_origin ||
            (Array.isArray((product as any).tags) && (product as any).tags.length > 0)) && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Tag className="w-3.5 h-3.5 text-orange-600" />
                Availability, Origin & Tags
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase block mb-1.5">
                    Available Countries
                  </span>
                  {Array.isArray((product as any).available_country_names) &&
                  (product as any).available_country_names.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {(product as any).available_country_names.map(
                        (cName: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200/80 text-emerald-700 font-semibold text-[11px]"
                          >
                            {cName}
                          </span>
                        )
                      )}
                    </div>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-slate-500">Country of Origin</span>
                  <span className="font-semibold text-slate-900">
                    {(product as any).country_of_origin_name ||
                      ((product as any).country_of_origin
                        ? `Country #${(product as any).country_of_origin}`
                        : "-")}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase block mb-1.5">
                    Tags
                  </span>
                  {Array.isArray((product as any).tags) &&
                  (product as any).tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {(product as any).tags.map((tagName: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-semibold text-[11px]"
                        >
                          #{tagName}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400">-</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {
        deleteConfirmOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-5 space-y-4">
              <h3 className="text-base font-bold text-slate-900">Delete Product</h3>
              <p className="text-xs text-slate-600">
                Are you sure you want to permanently delete <strong>{product.product_name}</strong>? This action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteConfirmOpen(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-rose-600 text-white hover:bg-rose-700"
                >
                  {isDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Delete Permanently"}
                </Button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
};

export default ProductDetailPage;
