import React, { useEffect, useState, useCallback, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  FormField,
  TextInput,
  SelectInput,
  SearchDropdown,
  SearchDropdownOption,
} from "@/components/form";
import { TicketPercent, Sparkles, Loader2, Percent } from "lucide-react";
import { PromoCodeFormData } from "../types";
import { apiClient, ENDPOINTS } from "@/config/api.config";

interface PromoCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  influencers: any[];
  onSubmit: (formData: PromoCodeFormData) => Promise<boolean>;
  loading?: boolean;
}

export const PromoCodeDialog: React.FC<PromoCodeDialogProps> = ({
  open,
  onOpenChange,
  influencers,
  onSubmit,
  loading = false,
}) => {
  const [validationError, setValidationError] = useState("");
  const [productOptions, setProductOptions] = useState<SearchDropdownOption[]>([]);
  const [selectedProductOption, setSelectedProductOption] =
    useState<SearchDropdownOption | null>(null);
  const [productPage, setProductPage] = useState(1);
  const [hasMoreProducts, setHasMoreProducts] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingMoreProducts, setLoadingMoreProducts] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const isFetchingProductsRef = useRef(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PromoCodeFormData>({
    defaultValues: {
      promocode: "",
      influencer: "",
      discount: "",
      expiry_date: "",
      no_of_promocode: "",
      product: "",
      product_id: null,
    },
  });

  const fetchProducts = useCallback(
    async (pageNum: number, searchStr: string, append: boolean) => {
      if (isFetchingProductsRef.current) return;
      isFetchingProductsRef.current = true;
      if (append) {
        setLoadingMoreProducts(true);
      } else {
        setLoadingProducts(true);
      }

      try {
        const res = await apiClient.post(ENDPOINTS.PRODUCTS.LIST, {
          page_number: pageNum,
          row_data: 20,
          search_key: searchStr || "",
        });

        const payload = res?.data;
        const rawList = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.results)
            ? payload.results
            : [];

        const mapped: SearchDropdownOption[] = rawList.map((item: any) => ({
          value: item.id,
          label:
            item.product_name ||
            item.name ||
            item.title ||
            `Product #${item.id}`,
          image:
            item.product_image_1 ||
            item.product_image ||
            item.image ||
            item.thumbnail ||
            item.images?.[0]?.image ||
            item.images?.[0] ||
            null,
          subtitle: item.sku ? `SKU: ${item.sku}` : undefined,
          raw: item,
        }));

        setProductOptions((prev) => {
          if (!append) return mapped;
          const seen = new Set(prev.map((p) => String(p.value)));
          const next = mapped.filter((p) => !seen.has(String(p.value)));
          return [...prev, ...next];
        });

        const totalCount =
          payload?.total ??
          payload?.product_count ??
          payload?.total_records ??
          payload?.total_data;

        if (typeof totalCount === "number" && totalCount > 0) {
          setHasMoreProducts(pageNum * 20 < totalCount);
        } else {
          setHasMoreProducts(rawList.length >= 20);
        }
        setProductPage(pageNum);
      } catch (err) {
        console.error("Failed to fetch products for promo code:", err);
        if (!append) setProductOptions([]);
        setHasMoreProducts(false);
      } finally {
        isFetchingProductsRef.current = false;
        setLoadingProducts(false);
        setLoadingMoreProducts(false);
      }
    },
    []
  );

  useEffect(() => {
    if (open) {
      reset({
        promocode: "",
        influencer: "",
        discount: "",
        expiry_date: "",
        no_of_promocode: "",
        product: "",
        product_id: null,
      });
      setSelectedProductOption(null);
      setProductSearch("");
      setValidationError("");
      fetchProducts(1, "", false);
    }
  }, [open, reset, fetchProducts]);

  const handleProductSearchChange = useCallback(
    (search: string) => {
      setProductSearch((prev) => {
        if (prev === search) return prev;
        fetchProducts(1, search, false);
        return search;
      });
    },
    [fetchProducts]
  );

  const handleLoadMoreProducts = useCallback(() => {
    if (!hasMoreProducts || loadingProducts || loadingMoreProducts) return;
    fetchProducts(productPage + 1, productSearch, true);
  }, [
    hasMoreProducts,
    loadingProducts,
    loadingMoreProducts,
    productPage,
    productSearch,
    fetchProducts,
  ]);

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "SAVE";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setValue("promocode", code);
  };

  const onFormSubmit = async (data: PromoCodeFormData) => {
    const discountNum = Number(data.discount);
    if (isNaN(discountNum) || discountNum <= 0 || discountNum >= 100) {
      setValidationError("Discount must be a percentage between 1 and 99.");
      return;
    }
    if (!data.product_id) {
      setValidationError("Please select a product.");
      return;
    }

    setValidationError("");
    const success = await onSubmit({
      ...data,
      discount: discountNum,
      product: Number(data.product_id)
      // product_id: Number(data.product_id),
    });
    if (success) {
      onOpenChange(false);
    }
  };

  const activeInfluencers = (influencers || [])
    .filter((inf) => (inf?.status || "").toLowerCase() === "active")
    .slice()
    .sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));

  const influencerOptions = activeInfluencers.map((inf) => ({
    label: `${inf.name}${inf.country ? ` (${inf.country})` : ""}`,
    value: String(inf.id),
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[400vh] overflow-y-auto overflow-x-hidden max-w-xl rounded-2xl p-6 bg-white border border-slate-200/80">
        <DialogHeader className="pb-3 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <TicketPercent className="w-5 h-5" />
            </div>
            <span>Create Promo Code</span>
          </DialogTitle>
        </DialogHeader>

        {validationError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl">
            {validationError}
          </div>
        )}

        <form className="space-y-4 pt-2 min-w-0 w-full" onSubmit={handleSubmit(onFormSubmit)}>
          {/* Influencer Selector */}
          <FormField
            label="Partner Influencer"
            required
            hint="The discount code will be assigned to this influencer partner."
            error={errors.influencer?.message}
          >
            <Controller
              name="influencer"
              control={control}
              rules={{ required: "Please select an influencer" }}
              render={({ field }) => (
                <SelectInput
                  value={field.value}
                  onChange={field.onChange}
                  options={influencerOptions}
                  placeholder="Select partner influencer"
                  error={Boolean(errors.influencer)}
                />
              )}
            />
          </FormField>

          {/* Promo Code String + Generator */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 select-none block">
                Promo Code Voucher <span className="text-red-500 font-bold">*</span>
              </label>
              <button
                type="button"
                onClick={generateRandomCode}
                className="text-xs text-orange-600 hover:text-orange-700 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Auto Generate
              </button>
            </div>
            <TextInput
              {...register("promocode", { required: "Promo code is required" })}
              placeholder="e.g. SUMMER25, FLASH50"
              className="uppercase font-mono"
              error={Boolean(errors.promocode)}
            />
          </div>

          {/* Product Searchable Selector */}
          <FormField
            label="Product"
            required
            hint="Search and select the product for this promo code."
            error={errors.product_id?.message}
          >
            <Controller
              name="product_id"
              control={control}
              rules={{ required: "Please select a product" }}
              render={({ field }) => (
                <SearchDropdown
                  value={field.value}
                  selectedOption={selectedProductOption}
                  options={productOptions}
                  onChange={(val, option) => {
                    field.onChange(val);
                    setSelectedProductOption(option);
                    setValue("product", option?.label || "");
                  }}
                  onSearchChange={handleProductSearchChange}
                  onLoadMore={handleLoadMoreProducts}
                  hasMore={hasMoreProducts}
                  loading={loadingProducts}
                  loadingMore={loadingMoreProducts}
                  placeholder="Search and select product..."
                  searchPlaceholder="Search products by name..."
                  emptyText="No products found"
                  allowClear
                  error={Boolean(errors.product_id)}
                />
              )}
            />
          </FormField>

          {/* Discount Percentage */}
          <FormField
            label="Discount Percentage (%)"
            required
            hint="Applies percentage discount on customer orders."
            error={errors.discount?.message}
          >
            <TextInput
              type="number"
              step="0.01"
              min="1"
              max="99"
              {...register("discount", {
                required: "Discount percentage is required",
              })}
              placeholder="e.g. 10.5"
              rightElement={<Percent className="w-4 h-4 text-slate-400" />}
              error={Boolean(errors.discount)}
            />
          </FormField>

          {/* Expiry Date & No. of Promo Codes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Expiry Date"
              required
              error={errors.expiry_date?.message}
            >
              <TextInput
                type="date"
                {...register("expiry_date", {
                  required: "Expiry date is required",
                })}
                error={Boolean(errors.expiry_date)}
              />
            </FormField>

            <FormField
              label="No. of Promo Codes"
              required
              error={errors.no_of_promocode?.message}
            >
              <TextInput
                type="number"
                min="1"
                {...register("no_of_promocode", {
                  required: "Number of promo codes is required",
                })}
                placeholder="e.g. 50"
                error={Boolean(errors.no_of_promocode)}
              />
            </FormField>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="h-10 px-6 bg-orange-600 hover:bg-orange-700 text-white font-medium rounded-xl shadow-xs transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Voucher"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
