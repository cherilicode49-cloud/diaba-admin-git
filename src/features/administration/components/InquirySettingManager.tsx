import React, { useState, useEffect } from "react";
import {
  MessageSquareQuote,
  Edit3,
  X,
  Save,
  CheckCircle2,
  Sparkles,
  DollarSign,
  HelpCircle,
  Coins,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiClient, ENDPOINTS } from "@/config/api.config";

export interface InquirySetting {
  id?: number;
  free_inquiry: string;
  inquiry_currency: string;
  inquiry_price: number | string;
  is_free_inquiry: boolean;
}

const SUPPORTED_CURRENCIES = [
  { code: "USD", label: "USD ($) - US Dollar" },
  { code: "XOF", label: "XOF (CFA) - West African CFA" },
  { code: "XAF", label: "XAF (FCFA) - Central African CFA" },
  { code: "CDF", label: "CDF (FC) - Congolese Franc" },
  { code: "GNF", label: "GNF (GNF) - Guinean Franc" },
];

interface InquirySettingManagerProps {
  customTrigger?: (
    openPopup: () => void,
    currentSetting: InquirySetting,
    isLoading: boolean
  ) => React.ReactNode;
  disabled?: boolean;
}

export const InquirySettingManager: React.FC<InquirySettingManagerProps> = ({
  customTrigger,
  disabled = false,
}) => {
  const { toast } = useToast();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const defaultSetting: InquirySetting = {
    free_inquiry: "0",
    inquiry_currency: "USD",
    inquiry_price: 0,
    is_free_inquiry: true,
  };

  const [currentSetting, setCurrentSetting] = useState<InquirySetting>(defaultSetting);
  const [tempSetting, setTempSetting] = useState<InquirySetting>(defaultSetting);

  // Lock body scroll when popup is open
  useEffect(() => {
    document.body.style.overflow = isPopupOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isPopupOpen]);

  // Fetch current setting on mount
  useEffect(() => {
    fetchInquirySetting();
  }, []);

  const fetchInquirySetting = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get(ENDPOINTS.SETTINGS.INQUIRY_SETTING);
      if (response.data) {
        const raw = response.data.data ?? response.data;
        const data = Array.isArray(raw) ? raw[0] : raw;
        if (data) {
          const parsed: InquirySetting = {
            id: data.id,
            free_inquiry: data.free_inquiry !== undefined && data.free_inquiry !== null
              ? String(data.free_inquiry)
              : "0",
            inquiry_currency: data.inquiry_currency || "USD",
            inquiry_price: data.inquiry_price !== undefined ? Number(data.inquiry_price) : 0,
            is_free_inquiry:
              typeof data.is_free_inquiry === "boolean"
                ? data.is_free_inquiry
                : String(data.is_free_inquiry).toLowerCase() === "true",
          };
          setCurrentSetting(parsed);
          setTempSetting(parsed);
        }
      }
    } catch (error) {
      console.error("Error fetching inquiry settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenPopup = () => {
    setTempSetting({ ...currentSetting });
    setIsPopupOpen(true);
  };

  const handleClosePopup = () => {
    setIsPopupOpen(false);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);

    try {
      const payload: Record<string, any> = {
        is_free_inquiry: tempSetting.is_free_inquiry,
      };

      if (!tempSetting.is_free_inquiry) {
        // When not free, validate and send paid inquiry values
        const price = Number(tempSetting.inquiry_price);
        if (isNaN(price) || price < 0) {
          toast({
            title: "Validation Error",
            description: "Please enter a valid non-negative inquiry price.",
            variant: "destructive",
          });
          setIsSaving(false);
          return;
        }
        payload.inquiry_price = price;
        payload.inquiry_currency = tempSetting.inquiry_currency || "USD";
        payload.free_inquiry = "false";
      }

      const response = await apiClient.post(ENDPOINTS.SETTINGS.INQUIRY_SETTING, payload);

      if (response.status === 200 || response.status === 201 || response.data?.status) {
        const raw = response.data?.data ?? response.data;
        const updated = Array.isArray(raw) ? raw[0] : (raw || payload);

        const newSetting: InquirySetting = {
          id: updated?.id || currentSetting.id,
          free_inquiry: String(
            updated?.free_inquiry ?? payload.free_inquiry ?? tempSetting.free_inquiry ?? "0"
          ),
          inquiry_currency: String(
            updated?.inquiry_currency ?? payload.inquiry_currency ?? tempSetting.inquiry_currency ?? "USD"
          ),
          inquiry_price: Number(
            updated?.inquiry_price ?? payload.inquiry_price ?? tempSetting.inquiry_price ?? 0
          ),
          is_free_inquiry: Boolean(updated?.is_free_inquiry ?? payload.is_free_inquiry),
        };

        setCurrentSetting(newSetting);
        setTempSetting(newSetting);
        setIsPopupOpen(false);

        toast({
          title: "Inquiry Settings Updated",
          description: newSetting.is_free_inquiry
            ? "Inquiries are now free for all users."
            : `Inquiry price set to ${newSetting.inquiry_price} ${newSetting.inquiry_currency}.`,
        });
      } else {
        throw new Error(response.data?.message || "Failed to update settings");
      }
    } catch (error: any) {
      console.error("Error updating inquiry settings:", error);
      toast({
        title: "Update Failed",
        description: error.response?.data?.message || error.message || "Failed to save inquiry settings.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      {customTrigger ? (
        customTrigger(handleOpenPopup, currentSetting, isLoading)
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between hover:border-amber-300 transition-all group">
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                <MessageSquareQuote className="w-6 h-6" />
              </div>
              <Badge
                variant="outline"
                className={`text-[11px] font-bold ${currentSetting.is_free_inquiry
                  ? "border-emerald-200 text-emerald-700 bg-emerald-50/70"
                  : "border-amber-200 text-amber-700 bg-amber-50/70"
                  }`}
              >
                {currentSetting.is_free_inquiry ? "✨ 100% Free" : "Paid / Quota"}
              </Badge>
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900 group-hover:text-amber-950 transition-colors">
                Inquiry Rules & Pricing
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Configure quote inquiry billing thresholds, free inquiry limits, and pricing currency.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              {currentSetting.is_free_inquiry ? (
                <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-semibold text-emerald-800">
                    Quotations are completely free for all customers
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700">Inquiry Price</span>
                    <span className="font-mono font-bold text-amber-700">
                      {currentSetting.inquiry_price} {currentSetting.inquiry_currency}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700">Free Inquiries Quota</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {currentSetting.free_inquiry || "0"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100">
            <Button
              type="button"
              onClick={handleOpenPopup}
              disabled={disabled}
              className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs h-10 shadow-xs flex items-center justify-center gap-2"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Configure Inquiries
            </Button>
          </div>
        </div>
      )}

      {/* Configuration Modal */}
      {isPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-amber-50/50 via-white to-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200/80 text-amber-700 flex items-center justify-center shadow-2xs">
                  <MessageSquareQuote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Inquiry Settings & Pricing</h3>
                  <p className="text-xs text-slate-500">Configure customer quote inquiry billing rules</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClosePopup}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSave} className="p-6 space-y-6">
              {/* Primary Free / Paid Mode Toggle */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4 transition-all">
                <div className="space-y-1 pr-2">
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="is_free_inquiry_toggle"
                      className="text-sm font-bold text-slate-900 cursor-pointer"
                    >
                      Free Inquiries for Customers
                    </Label>
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-bold ${tempSetting.is_free_inquiry
                        ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                        : "border-slate-300 text-slate-600 bg-white"
                        }`}
                    >
                      {tempSetting.is_free_inquiry ? "100% Free" : "Paid Service"}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {tempSetting.is_free_inquiry
                      ? "Quotations and inquiries are free of charge. Pricing fields are disabled."
                      : "Paid inquiry mode is active. Fill in the pricing and quota details below."}
                  </p>
                </div>

                <Switch
                  id="is_free_inquiry_toggle"
                  checked={tempSetting.is_free_inquiry}
                  onCheckedChange={(checked) =>
                    setTempSetting((prev) => ({ ...prev, is_free_inquiry: checked }))
                  }
                  className="data-[state=checked]:bg-emerald-600 shrink-0"
                />
              </div>

              {/* Conditional Content based on is_free_inquiry */}
              {tempSetting.is_free_inquiry ? (
                /* Free Mode Notice */
                <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-start gap-3.5 transition-all">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-emerald-950">
                      Zero-Fee Inquiry Policy Active
                    </h4>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      Every customer on the platform can request quotations and product inquiries without paying fees or consuming quotas.
                    </p>
                  </div>
                </div>
              ) : (
                /* Paid Mode Fields */
                <div className="space-y-4 pt-1 animate-in fade-in duration-200">
                  <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/60 flex items-center gap-2.5 text-xs text-amber-800">
                    <Coins className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Specify the per-inquiry rate and any initial free quota granted.</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Inquiry Price */}
                    <div className="space-y-1.5">
                      <Label htmlFor="inquiry_price" className="text-xs font-bold text-slate-700">
                        Inquiry Price <span className="text-rose-500">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="inquiry_price"
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="e.g. 10.50"
                          value={tempSetting.inquiry_price}
                          onChange={(e) =>
                            setTempSetting((prev) => ({
                              ...prev,
                              inquiry_price: e.target.value === "" ? "" : Number(e.target.value),
                            }))
                          }
                          className="pl-8 text-sm font-semibold rounded-xl border-slate-200 focus-visible:ring-amber-500"
                          required
                        />
                        <DollarSign className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      </div>
                      <p className="text-[11px] text-slate-400">Cost charged per inquiry submitted</p>
                    </div>

                    {/* Inquiry Currency */}
                    <div className="space-y-1.5">
                      <Label htmlFor="inquiry_currency" className="text-xs font-bold text-slate-700">
                        Billing Currency <span className="text-rose-500">*</span>
                      </Label>
                      <Select
                        value={tempSetting.inquiry_currency}
                        onValueChange={(val) =>
                          setTempSetting((prev) => ({ ...prev, inquiry_currency: val }))
                        }
                      >
                        <SelectTrigger
                          id="inquiry_currency"
                          className="rounded-xl border-slate-200 text-sm font-semibold"
                        >
                          <SelectValue placeholder="Select Currency" />
                        </SelectTrigger>
                        <SelectContent>
                          {SUPPORTED_CURRENCIES.map((c) => (
                            <SelectItem key={c.code} value={c.code}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-[11px] text-slate-400">Currency used for billing invoices</p>
                    </div>
                  </div>

                  {/* Free Inquiry Allowance */}
                  <div className="space-y-1.5">
                    <Label htmlFor="free_inquiry" className="text-xs font-bold text-slate-700">
                      Free Inquiries Quota / Allowance
                    </Label>
                    <Input
                      id="free_inquiry"
                      type="text"
                      placeholder="e.g. 5 (or '0' for no free inquiries)"
                      value={tempSetting.free_inquiry}
                      onChange={(e) =>
                        setTempSetting((prev) => ({ ...prev, free_inquiry: e.target.value }))
                      }
                      className="text-sm font-semibold rounded-xl border-slate-200 focus-visible:ring-amber-500"
                    />
                    <p className="text-[11px] text-slate-400">
                      Number of inquiries allowed free before charging the customer
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClosePopup}
                  disabled={isSaving}
                  className="rounded-xl text-xs font-semibold px-4 h-10 border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl text-xs font-semibold px-5 h-10 bg-amber-600 hover:bg-amber-700 text-white shadow-xs flex items-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      Save Configuration
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default InquirySettingManager;
