// src/features/products/pages/ProductFormPage.tsx
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { ProductFormData, ProductDetailResponse } from "../types";
import {
  useProductDetail,
  useProductMutations,
  useProductFormLookups,
} from "../hooks";
import {
  GeneralInfoCard,
  PricingInventoryCard,
  LogisticsDimensionsCard,
  MediaGalleryCard,
  ModelsVariantsBuilder,
  SpecificationsBuilder,
  TaxonomyCard,
  ProductStatusControlCard,
  AttributesIdentifiersCard,
} from "../components";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Loader2, Plus, Sparkles, Check } from "lucide-react";

const cleanFieldValue = (val: any, fallback: any = "") => {
  if (val === null || val === undefined) return fallback;
  const str = String(val).trim();
  if (!str || str.toLowerCase() === "undefined" || str.toLowerCase() === "null") {
    return fallback;
  }
  return val;
};

const isValidFieldValue = (val: any): boolean => {
  if (val === null || val === undefined) return false;
  const str = String(val).trim();
  return str !== "" && str.toLowerCase() !== "undefined" && str.toLowerCase() !== "null";
};

const initialFormValues: ProductFormData = {
  product_name: "",
  product_name_french: "",
  category: "",
  subcategory: "",
  description: "",
  description_french: "",
  price: "",
  discount: "",
  final_price: "",
  price_currency: "USD",
  quantity: "100",
  available_quantity: "100",
  min_order_quantity: "1",
  max_order_quantity: "",
  unit_of_measure: "carton",
  shipping_via: "By Ship",
  delay_days_air: "",
  delay_days_ship: "",
  delay_days_express: "",
  length: "",
  width: "",
  height: "",
  weight: "",
  carton_length: "",
  carton_width: "",
  carton_height: "",
  carton_weight: "",
  vendor: "",
  country_of_origin: "",
  available_country: [],
  tag: [],
  product_type: "",
  product_packaging: "",
  product_packaging_value: "",
  material: "",
  color: "",
  refpro: "",
  reuser: "",
  is_inquiry: false,
  status: "Active",
  specifications: [],
  product_image_1: null,
  product_image_2: null,
  product_image_3: null,
  product_image_4: null,
  product_image_5: null,
  product_image_6: null,
  product_image_7: null,
  product_image_8: null,
  product_video: null,
  models: [
    {
      name: "Default Model",
      model_name_french: "Modèle par défaut",
      image: null,
      variants: [
        {
          name: "Standard",
          variant_name_french: "Standard",
          price: 0,
          vendor: null,
          vendor_price: 0,
        },
      ],
    },
  ],
};

interface ProductFormPageProps {
  mode?: "create" | "edit";
  basePath?: string;
}

export const ProductFormPage: React.FC<ProductFormPageProps> = ({
  mode = "create",
  basePath = "/dashboard/admin/product",
}) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = mode === "edit" || (Boolean(id) && id !== "create");

  // Load details in Edit mode
  const {
    data: detailResponse,
    isLoading: isLoadingDetail,
  } = useProductDetail(isEdit ? id : undefined);

  // Lookups (categories, subcategories, countries, vendors, tags, etc.)
  const {
    categories,
    subcategories,
    vendors,
    countries,
    tags,
    refetchTags,
    productTypes,
    packagingList,
    isLoadingLookups,
  } = useProductFormLookups();

  // Mutations
  const {
    createProduct,
    updateProduct,
    isSubmitting,
  } = useProductMutations();

  const form = useForm<ProductFormData>({
    defaultValues: initialFormValues,
  });

  const { handleSubmit, reset, setValue } = form;
  const { user } = useAuth();
  const isVendor = user?.role === "vendor";

  // Pre-fill vendor when vendor is creating a new product
  useEffect(() => {
    if (!isEdit && isVendor && user?.id) {
      setValue("vendor", String(user.id));
    }
  }, [isEdit, isVendor, user?.id, setValue]);

  // Pre-populate form when editing
  useEffect(() => {
    if (isEdit && detailResponse?.data) {
      const p = detailResponse.data;
      const models = detailResponse.models || [];

      // Parse specifications
      let specs = [];
      if (Array.isArray(p.other_specification)) {
        specs = p.other_specification;
      } else if (typeof p.other_specification === "string") {
        try {
          specs = JSON.parse(p.other_specification);
        } catch {
          specs = [];
        }
      }

      // Map models & variants
      const mappedModels = models.map((m) => ({
        id: m.id,
        name: m.model_name || m.name || "Model",
        model_name_french: m.model_name_french || "",
        image: m.model_image || m.image || null,
        variants: (m.variants || []).map((v) => ({
          id: v.id,
          name: v.name || "Variant",
          variant_name_french: v.variant_name_french || v.name_french || "",
          price: v.price || 0,
          price_tiers: Array.isArray((v as any).price_tiers)
            ? (v as any).price_tiers.map((t: any) => ({
                id: t.id,
                min_qty: t.min_quantity ?? t.min_qty ?? "",
                max_qty: t.max_quantity ?? t.max_qty ?? "",
                price: t.price ?? "",
              }))
            : [],
          image: v.image || null,
          vendor: v.vendor_list?.[0]?.vendor?.id || null,
          vendor_price: v.vendor_list?.[0]?.price || 0,
          length: v.length || "",
          width: v.width || "",
          height: v.height || "",
          weight: v.weight || "",
          carton_length: v.carton_length || "",
          carton_width: v.carton_width || "",
          carton_height: v.carton_height || "",
          carton_weight: v.carton_weight || "",
        })),
      }));

      reset({
        id: p.id,
        product_name: p.product_name || "",
        product_name_french: p.product_name_french || "",
        category: p.category ? String(p.category) : "",
        subcategory: p.subcategory ? String(p.subcategory) : "",
        description: p.description || "",
        description_french: p.description_french || "",
        price: cleanFieldValue(p.price, ""),
        discount: cleanFieldValue(p.discount, ""),
        final_price: cleanFieldValue(p.final_price, ""),
        price_currency: "USD",
        quantity: cleanFieldValue(p.quantity, "100"),
        available_quantity: cleanFieldValue(p.available_quantity, ""),
        min_order_quantity: cleanFieldValue(p.min_order_quantity, "1"),
        max_order_quantity: cleanFieldValue(p.max_order_quantity, ""),
        unit_of_measure: p.unit_of_measure || "carton",
        shipping_via: p.shipping_via || "By Ship",
        delay_days_air: p.delay_days_air ?? "",
        delay_days_ship: p.delay_days_ship ?? "",
        delay_days_express: p.delay_days_express ?? "",
        length: p.length ?? "",
        width: p.width ?? "",
        height: p.height ?? "",
        weight: p.weight ?? "",
        carton_length: p.carton_length ?? "",
        carton_width: p.carton_width ?? "",
        carton_height: p.carton_height ?? "",
        carton_weight: p.carton_weight ?? "",
        vendor: p.vendor ? String(p.vendor) : "",
        country_of_origin: p.country_of_origin ? String(p.country_of_origin) : "",
        available_country: (() => {
          if (!p.available_country) return [];
          if (Array.isArray(p.available_country)) {
            const hasAllId = p.available_country.some(
              (c: any) => String(c).trim().toLowerCase() === "all" || String(c) === "1"
            );
            const hasAllName =
              Array.isArray((p as any).available_country_names) &&
              (p as any).available_country_names.some(
                (n: any) => String(n).trim().toLowerCase() === "all"
              );
            if (hasAllId || hasAllName) {
              return ["all"];
            }
            return p.available_country;
          }
          if (typeof p.available_country === "string") {
            const trimmed = p.available_country.trim();
            if (trimmed.toLowerCase() === "all") {
              return ["all"];
            }
            try {
              const parsed = JSON.parse(trimmed);
              if (Array.isArray(parsed)) {
                if (parsed.some((c: any) => String(c).trim().toLowerCase() === "all")) {
                  return ["all"];
                }
                return parsed;
              }
            } catch {
              // Not JSON
            }
            return trimmed.split(",").map((s) => s.trim()).filter(Boolean);
          }
          return [];
        })(),
        tag: (() => {
          if (Array.isArray(p.tag)) {
            return p.tag.map((t: any) =>
              typeof t === "object" && t?.id ? String(t.id) : String(t)
            );
          }
          if (typeof p.tag === "string" && p.tag.trim()) {
            try {
              const parsed = JSON.parse(p.tag);
              if (Array.isArray(parsed)) {
                return parsed.map((t: any) =>
                  typeof t === "object" && t?.id ? String(t.id) : String(t)
                );
              }
            } catch {
              return p.tag.split(",").map((s) => s.trim()).filter(Boolean);
            }
          }
          return [];
        })(),
        product_type: p.product_type ? String(p.product_type) : "",
        product_packaging: p.product_packaging ? String(p.product_packaging) : "",
        product_packaging_value: p.product_packaging_value || "",
        material: p.material || "",
        color: p.color || "",
        refpro: p.refpro || "",
        reuser: p.reuser || "",
        is_inquiry: Boolean(p.is_inquiry),
        status: p.status || "Active",
        specifications: specs,
        product_image_1: p.product_image_1 || null,
        product_image_2: p.product_image_2 || null,
        product_image_3: p.product_image_3 || null,
        product_image_4: p.product_image_4 || null,
        product_image_5: p.product_image_5 || null,
        product_image_6: p.product_image_6 || null,
        product_image_7: p.product_image_7 || null,
        product_image_8: p.product_image_8 || null,
        product_video: p.product_video || null,
        models: mappedModels.length > 0 ? mappedModels : initialFormValues.models,
      });
    }
  }, [isEdit, detailResponse, reset]);

  // Form submission builder
  const onSubmit = async (data: ProductFormData) => {
    const formData = new FormData();

    // 1. Base Attributes
    formData.append("product_name", data.product_name);
    formData.append("product_name_french", data.product_name_french || data.product_name);
    formData.append("category", String(data.category));
    formData.append("subcategory", String(data.subcategory));
    if (data.vendor) formData.append("vendor", String(data.vendor));
    if (data.description) formData.append("description", data.description);
    if (data.description_french) formData.append("description_french", data.description_french);
    if (data.unit_of_measure) formData.append("unit_of_measure", data.unit_of_measure);
    if (data.price) formData.append("price", String(data.price));
    if (data.discount) formData.append("discount", String(data.discount));
    if (data.final_price) formData.append("final_price", String(data.final_price));
    formData.append("price_currency", data.price_currency || "USD");
    if (isValidFieldValue(data.quantity)) formData.append("quantity", String(data.quantity));
    if (isValidFieldValue(data.available_quantity)) formData.append("available_quantity", String(data.available_quantity));
    if (isValidFieldValue(data.min_order_quantity)) formData.append("min_order_quantity", String(data.min_order_quantity));
    if (isValidFieldValue(data.max_order_quantity)) formData.append("max_order_quantity", String(data.max_order_quantity));
    if (data.shipping_via) formData.append("shipping_via", data.shipping_via);
    if (data.delay_days_air) formData.append("delay_days_air", String(data.delay_days_air));
    if (data.delay_days_ship) formData.append("delay_days_ship", String(data.delay_days_ship));
    if (data.delay_days_express) formData.append("delay_days_express", String(data.delay_days_express));
    // Fallback product-level dimensions from variant if omitted
    const firstVar = data.models?.[0]?.variants?.[0];
    const prodLength = data.length || firstVar?.length;
    const prodWidth = data.width || firstVar?.width;
    const prodHeight = data.height || firstVar?.height;
    const prodWeight = data.weight || firstVar?.weight;
    const prodCartonL = data.carton_length || firstVar?.carton_length;
    const prodCartonW = data.carton_width || firstVar?.carton_width;
    const prodCartonH = data.carton_height || firstVar?.carton_height;
    const prodCartonWt = data.carton_weight || firstVar?.carton_weight;

    if (prodLength) formData.append("length", String(prodLength));
    if (prodWidth) formData.append("width", String(prodWidth));
    if (prodHeight) formData.append("height", String(prodHeight));
    if (prodWeight) formData.append("weight", String(prodWeight));
    if (prodCartonL) formData.append("carton_length", String(prodCartonL));
    if (prodCartonW) formData.append("carton_width", String(prodCartonW));
    if (prodCartonH) formData.append("carton_height", String(prodCartonH));
    if (prodCartonWt) formData.append("carton_weight", String(prodCartonWt));
    if (data.country_of_origin) formData.append("country_of_origin", String(data.country_of_origin));
    if (data.product_type) formData.append("product_type", String(data.product_type));
    if (data.product_packaging) formData.append("product_packaging", String(data.product_packaging));
    if (data.product_packaging_value) formData.append("product_packaging_value", data.product_packaging_value);
    if (data.material) formData.append("material", data.material);
    if (data.color) formData.append("color", data.color);
    if (data.refpro) formData.append("refpro", data.refpro);
    if (data.reuser) formData.append("reuser", data.reuser);
    formData.append("is_inquiry", data.is_inquiry ? "1" : "0");
    formData.append("status", data.status || "Active");
    formData.append("login_flag", "Admin");

    // Available Countries & Tags (Comma-separated string as per API spec e.g. "1,4" or "all")
    if (Array.isArray(data.available_country) && data.available_country.length > 0) {
      const isAll =
        data.available_country.some((c) => String(c).trim().toLowerCase() === "all") ||
        (countries.length > 0 && data.available_country.length >= countries.length);

      if (isAll) {
        formData.append("available_country", "all");
      } else {
        formData.append("available_country", data.available_country.join(","));
      }
    } else if (typeof data.available_country === "string" && data.available_country.trim()) {
      const isAll = data.available_country.trim().toLowerCase() === "all";
      formData.append("available_country", isAll ? "all" : data.available_country.trim());
    }

    if (Array.isArray(data.tag) && data.tag.length > 0) {
      formData.append("tag", data.tag.join(","));
    } else if (typeof data.tag === "string" && data.tag.trim()) {
      formData.append("tag", data.tag.trim());
    }

    // 2. Specifications JSON String (Always sends valid JSON array string e.g. "[]")
    const specs = Array.isArray(data.specifications) ? data.specifications : [];
    formData.append("other_specification", JSON.stringify(specs));

    // 3. Gallery Images (1 - 8)
    for (let slot = 1; slot <= 8; slot++) {
      const key = `product_image_${slot}` as keyof ProductFormData;
      const imgVal = data[key];
      if (imgVal instanceof File) {
        formData.append(`product_image_${slot}`, imgVal);
      } else if (typeof imgVal === "string" && imgVal.trim().length > 0) {
        formData.append(`product_image_${slot}`, imgVal);
      }
    }

    // Video
    if (data.product_video instanceof File) {
      formData.append("product_video", data.product_video);
    } else if (typeof data.product_video === "string" && data.product_video) {
      formData.append("product_video", data.product_video);
    }

    // 4. Hierarchical Indexed Models & Variants
    const modelsList = data.models || [];
    modelsList.forEach((m, i) => {
      formData.append(`models[${i}][name]`, m.name);
      if (m.model_name_french) {
        formData.append(`models[${i}][model_name_french]`, m.model_name_french);
      }
      if (m.imageFile instanceof File) {
        formData.append(`models[${i}][image]`, m.imageFile);
      }

      (m.variants || []).forEach((v, j) => {
        formData.append(`models[${i}][variants][${j}][name]`, v.name);
        if (v.variant_name_french) {
          formData.append(`models[${i}][variants][${j}][variant_name_french]`, v.variant_name_french);
        }
        formData.append(`models[${i}][variants][${j}][price]`, String(v.price || 0));
        if (v.vendor) {
          formData.append(`models[${i}][variants][${j}][vendor]`, String(v.vendor));
        }
        if (v.vendor_price) {
          formData.append(`models[${i}][variants][${j}][vendor_price]`, String(v.vendor_price));
        }
        if (v.imageFile instanceof File) {
          formData.append(`models[${i}][variants][${j}][image]`, v.imageFile);
        }
        if (v.length) formData.append(`models[${i}][variants][${j}][length]`, String(v.length));
        if (v.width) formData.append(`models[${i}][variants][${j}][width]`, String(v.width));
        if (v.height) formData.append(`models[${i}][variants][${j}][height]`, String(v.height));
        if (v.weight) formData.append(`models[${i}][variants][${j}][weight]`, String(v.weight));
        if (v.carton_length) formData.append(`models[${i}][variants][${j}][carton_length]`, String(v.carton_length));
        if (v.carton_width) formData.append(`models[${i}][variants][${j}][carton_width]`, String(v.carton_width));
        if (v.carton_height) formData.append(`models[${i}][variants][${j}][carton_height]`, String(v.carton_height));
        if (v.carton_weight) formData.append(`models[${i}][variants][${j}][carton_weight]`, String(v.carton_weight));

        (v.price_tiers || [])
          .filter((t) => t.min_qty !== "" && t.price !== "")
          .forEach((t, k) => {
            formData.append(
              `models[${i}][variants][${j}][price_tiers][${k}][min_quantity]`,
              String(t.min_qty)
            );
            if (t.max_qty !== "" && t.max_qty !== null && t.max_qty !== undefined) {
              formData.append(
                `models[${i}][variants][${j}][price_tiers][${k}][max_quantity]`,
                String(t.max_qty)
              );
            }
            formData.append(
              `models[${i}][variants][${j}][price_tiers][${k}][price]`,
              String(t.price)
            );
          });
      });
    });

    try {
      if (isEdit && id) {
        formData.append("id", String(id));
        await updateProduct({ id, formData });
        navigate(`${basePath}/${id}`);
      } else {
        await createProduct(formData);
        navigate(basePath);
      }
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(basePath);
    }
  };

  if (isEdit && isLoadingDetail) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading product data...</p>
      </div>
    );
  }

  const pageTitle = isEdit
    ? `Edit Product: ${detailResponse?.data?.product_name || `Product #${id}`}`
    : "New Product";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-12">
      {/* ── Top Header & Action Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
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
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <span className="hover:text-slate-800 cursor-pointer" onClick={handleBack}>
                Products
              </span>
              <span>/</span>
              <span className="text-slate-900 font-semibold">{isEdit ? "Edit" : "New Product"}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
              {pageTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBack}
            disabled={isSubmitting}
            className="h-9 px-4 text-xs font-semibold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="h-9 px-5 text-xs font-bold rounded-xl bg-orange-600 text-white hover:bg-orange-700 shadow-xs gap-1.5 transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{isEdit ? "Updating..." : "Creating..."}</span>
              </>
            ) : (
              <>
                {isEdit ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{isEdit ? "Save Changes" : "Create Product"}</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── 2-Column Responsive Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column (~68% width: 8 of 12 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <GeneralInfoCard
            form={form}
            categories={categories}
            subcategories={subcategories}
          />

          {/* Product Media Gallery moved UP and compact */}
          <MediaGalleryCard form={form} />

          {/* Models & Variants Builder right with it, generously spaced */}
          <ModelsVariantsBuilder
            form={form}
            vendors={vendors}
          />
        </div>

        {/* Right Sidebar Column (~32% width: 4 of 12 cols) */}
        <div className="lg:col-span-4 space-y-6 sticky top-4">
          {/* Both Statuses placed on the upper side for immediate visibility */}
          <ProductStatusControlCard form={form} />

          {/* <PricingInventoryCard form={form} /> */}

          <LogisticsDimensionsCard
            form={form}
            productTypes={productTypes}
            packagingList={packagingList}
          />

          <AttributesIdentifiersCard
            form={form}
            tags={tags}
            categories={categories}
            refetchTags={refetchTags}
          />

          <TaxonomyCard
            form={form}
            vendors={vendors}
            countries={countries}
          />
        </div>
      </div>
    </form>
  );
};

export default ProductFormPage;
