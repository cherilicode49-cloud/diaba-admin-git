import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calculator, Globe, Save, RotateCcw, Loader2, Plane, Ship, Zap, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useShippingPrices } from "../hooks/useShippingPrices";
import { ShippingPriceRow, ShippingPricePayload } from "../types/logistics.types";

export const ShippingPricesTable: React.FC = () => {
  const navigate = useNavigate();
  const { priceData, isLoading, refetch, updatePrices, isUpdating } = useShippingPrices();

  const [localRows, setLocalRows] = useState<ShippingPriceRow[]>([]);
  const [changedRows, setChangedRows] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (priceData && priceData.length > 0) {
      setLocalRows(priceData);
      setChangedRows(new Set());
    }
  }, [priceData]);

  const handlePriceChange = (
    countryId: number,
    field: "price_by_air" | "price_by_ship" | "express_shipping",
    value: string
  ) => {
    // Decimal validation: allows numbers with up to 2 decimal places
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      setLocalRows((prev) =>
        prev.map((item) => (item.id === countryId ? { ...item, [field]: value } : item))
      );
      setChangedRows((prev) => new Set(prev).add(countryId));
    }
  };

  const handleReset = () => {
    setLocalRows(priceData);
    setChangedRows(new Set());
  };

  const handleSave = async () => {
    const payload: ShippingPricePayload[] = localRows
      .filter((item) => changedRows.has(item.id))
      .map((item) => ({
        country_id: item.id,
        price_by_air: item.price_by_air?.toString() || "0",
        price_by_ship: item.price_by_ship?.toString() || "0",
        express_shipping: item.express_shipping?.toString() || "0",
      }));

    try {
      await updatePrices(payload);
      setChangedRows(new Set());
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const filteredRows = localRows.filter((r) =>
    r.country_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.currency_code?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const hasChanges = changedRows.size > 0;

  if (isLoading && priceData.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Shipping Rates</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure baseline freight rates per kg or CBM for Air, Sea Cargo, and Express delivery
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-28 space-y-3 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <Loader2 className="w-9 h-9 animate-spin text-orange-600" />
          <p className="text-sm font-semibold text-slate-600">Loading shipping rates...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Single Clean Upper Heading with Action Buttons ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Shipping Rates</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure baseline freight rates per kg or CBM for Air, Sea Cargo, and Express delivery
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => navigate("/dashboard/admin/country")}
            className="rounded-xl border-slate-200 hover:bg-slate-50 shadow-2xs text-slate-700"
          >
            <Globe className="w-4 h-4 mr-1.5 text-blue-600" />
            Manage Countries
          </Button>

          {hasChanges && (
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={isUpdating}
              className="rounded-xl border-slate-200 hover:bg-slate-50 text-slate-600"
            >
              <RotateCcw className="w-4 h-4 mr-1.5" />
              Discard
            </Button>
          )}

          <Button
            onClick={handleSave}
            disabled={!hasChanges || isUpdating}
            className={`rounded-xl shadow-xs transition-all ${
              !hasChanges || isUpdating
                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                : "bg-orange-600 hover:bg-orange-700 text-white"
            }`}
          >
            {isUpdating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1.5" />
                Save Changes {hasChanges && `(${changedRows.size})`}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* ── Search & Filter Toolbar ── */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country or currency..."
            className="pl-9 h-10 rounded-xl bg-slate-50 border-slate-200 focus:bg-white text-sm"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 self-end sm:self-auto">
          <span>Showing {filteredRows.length} countries</span>
          {hasChanges && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium">
              {changedRows.size} unsaved {changedRows.size === 1 ? "change" : "changes"}
            </span>
          )}
        </div>
      </div>

      {/* ── Editable Rates Table ── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold text-slate-600 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-6">Destination Country</th>
                <th className="py-3.5 px-6">Currency</th>
                <th className="py-3.5 px-6">
                  <div className="flex items-center gap-1.5 text-blue-600">
                    <Plane className="w-4 h-4" />
                    <span>By Air (Per Kg)</span>
                  </div>
                </th>
                <th className="py-3.5 px-6">
                  <div className="flex items-center gap-1.5 text-teal-600">
                    <Ship className="w-4 h-4" />
                    <span>By Sea (Per CBM)</span>
                  </div>
                </th>
                <th className="py-3.5 px-6">
                  <div className="flex items-center gap-1.5 text-amber-600">
                    <Zap className="w-4 h-4" />
                    <span>By Express (Per Kg)</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-orange-500 mb-2" />
                    Loading shipping rates...
                  </td>
                </tr>
              ) : filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    No matching countries found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const isChanged = changedRows.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        isChanged ? "bg-amber-50/40" : "hover:bg-slate-50/50"
                      }`}
                    >
                      {/* Country Name */}
                      <td className="py-4 px-6 font-medium text-slate-900">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center border border-orange-200">
                            {row.country_name?.substring(0, 2).toUpperCase() || "GL"}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900 block">
                              {row.country_name}
                            </span>
                            {isChanged && (
                              <span className="text-[11px] font-medium text-amber-600">
                                Modified
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Currency */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-100 text-slate-800">
                          {row.currency_code} ({row.currency_symbol})
                        </span>
                      </td>

                      {/* Air Price */}
                      <td className="py-4 px-6">
                        <div className="flex items-center w-40 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                          <span className="text-xs font-semibold text-slate-500 mr-1.5 shrink-0">
                            {row.currency_symbol}
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={row.price_by_air}
                            onChange={(e) =>
                              handlePriceChange(row.id, "price_by_air", e.target.value)
                            }
                            placeholder="0.00"
                            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder-slate-300"
                          />
                        </div>
                      </td>

                      {/* Sea Cargo Price */}
                      <td className="py-4 px-6">
                        <div className="flex items-center w-40 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                          <span className="text-xs font-semibold text-slate-500 mr-1.5 shrink-0">
                            {row.currency_symbol}
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={row.price_by_ship}
                            onChange={(e) =>
                              handlePriceChange(row.id, "price_by_ship", e.target.value)
                            }
                            placeholder="0.00"
                            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder-slate-300"
                          />
                        </div>
                      </td>

                      {/* Express Price */}
                      <td className="py-4 px-6">
                        <div className="flex items-center w-40 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                          <span className="text-xs font-semibold text-slate-500 mr-1.5 shrink-0">
                            {row.currency_symbol}
                          </span>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={row.express_shipping}
                            onChange={(e) =>
                              handlePriceChange(row.id, "express_shipping", e.target.value)
                            }
                            placeholder="0.00"
                            className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder-slate-300"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ShippingPricesTable;
