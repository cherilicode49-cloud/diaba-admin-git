import React, { useState, useEffect } from "react";
import {
  DollarSign,
  Edit3,
  Package,
  Ship,
  X,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import { IMAGE } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import * as Action from "@/store/action/masters/currencyRates";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";

interface CurrencyRate {
  currency_code: string;
  currency_name: string;
  system_rate: string;
  live_rate: number;
  last_updated?: string;
}

interface CurrencyRateManagerProps {
  customTrigger?: (openPopup: () => void, currencyRates: CurrencyRate[]) => React.ReactNode;
}

const CurrencyRateManager: React.FC<CurrencyRateManagerProps> = ({ customTrigger }) => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [save, setSave] = useState(false);
  const [isFetchingRates, setIsFetchingRates] = useState(false);
  const [apiError, setApiError] = useState<string>("");
  const { currency_rates, currency_rates_update } = bindActionCreators(
    Action,
    dispatch
  );
  const [currencyRates, setCurrencyRates] = useState<CurrencyRate[]>([
    {
      currency_code: "XOF",
      currency_name: "West African CFA franc",
      system_rate: "",
      live_rate: 0,
    },
    {
      currency_code: "XAF",
      currency_name: "Central African CFA franc",
      system_rate: "",
      live_rate: 0,
    },
    {
      currency_code: "CDF",
      currency_name: "Congolese Franc",
      system_rate: "",
      live_rate: 0,
    },
    {
      currency_code: "GNF",
      currency_name: "Guinean Franc",
      system_rate: "",
      live_rate: 0,
    },
  ]);

  const [tempRates, setTempRates] = useState<CurrencyRate[]>(currencyRates);

  useEffect(() => {
    fetchSystemRates();
  }, [save]);

  //   useEffect(() => {
  //     if (isPopupOpen) {
  //       fetchLiveRates();
  //     }
  //   }, [isPopupOpen]);

  useEffect(() => {
    if (isPopupOpen) {
      document.body.style.overflow = "hidden";
      fetchLiveRates(); // Refresh live rates when popup opens
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isPopupOpen]);

  // Fetch system rates from your database
  const fetchSystemRates = async () => {
    try {
      const response = await currency_rates();
      //   const result = await response.json();
      if (response?.status === 200) {
        setCurrencyRates((prev) =>
          prev.map((rate) => {
            const found = response?.data?.data?.find(
              (r: any) => r.currency_code === rate.currency_code
            );
            return found ? { ...rate, system_rate: found.system_rate } : rate;
          })
        );
        setTempRates((prev) =>
          prev.map((rate) => {
            const found = response?.data?.data?.find(
              (r: any) => r.currency_code === rate.currency_code
            );
            return found ? { ...rate, system_rate: found.system_rate } : rate;
          })
        );
      }
    } catch (error) {
      console.error("Error fetching system rates:", error);
    }
  };

  // Fetch live exchange rates from free API


  // const fetchLiveRates = async () => {
  //   setIsFetchingRates(true);
  //   try {
  //     // Using exchangerate-api.com (Free tier: 1500 requests/month)
  //     const response = await fetch(
  //       "https://api.exchangerate-api.com/v4/latest/USD"
  //     );
  //     const data = await response.json();

  //     if (data.rates) {
  //       setCurrencyRates((prev) =>
  //         prev.map((rate) => ({
  //           ...rate,
  //           live_rate: data.rates[rate.currency_code] || 0,
  //           last_updated: data.date,
  //         }))
  //       );
  //       setTempRates((prev) =>
  //         prev.map((rate) => ({
  //           ...rate,
  //           live_rate: data.rates[rate.currency_code] || 0,
  //           last_updated: data.date,
  //         }))
  //       );
  //     }
  //   } catch (error) {
  //     console.error("Error fetching live rates:", error);
  //     // Fallback to hardcoded rates if API fails
  //     setCurrencyRates((prev) =>
  //       prev.map((rate) => ({
  //         ...rate,
  //         live_rate:
  //           rate.currency_code === "XOF"
  //             ? 565.74
  //             : rate.currency_code === "XAF"
  //             ? 563.04
  //             : 0,
  //       }))
  //     );
  //     setTempRates((prev) =>
  //       prev.map((rate) => ({
  //         ...rate,
  //         live_rate:
  //           rate.currency_code === "XOF"
  //             ? 565.74
  //             : rate.currency_code === "XAF"
  //             ? 563.04
  //             : 0,
  //       }))
  //     );
  //   } finally {
  //     setIsFetchingRates(false);
  //   }
  // };
  const useFallbackRates = () => {
    const fallbackRates = {
      XOF: 562.51,
      XAF: 562.51,
      CDF: 2236.07,   // Added CDF
      GNF: 8688.41    // Added GNF
    };

    setCurrencyRates((prev) =>
      prev.map((rate) => ({
        ...rate,
        live_rate: fallbackRates[rate.currency_code as keyof typeof fallbackRates] || 0,
        last_updated: "2024-12-24",
      }))
    );
    setTempRates((prev) =>
      prev.map((rate) => ({
        ...rate,
        live_rate: fallbackRates[rate.currency_code as keyof typeof fallbackRates] || 0,
        last_updated: "2024-12-24",
      }))
    );
  };

  const updateRates = (rates: { XOF?: number; XAF?: number; CDF?: number; GNF?: number }, date: string) => {
    setCurrencyRates((prev) =>
      prev.map((rate) => ({
        ...rate,
        live_rate: rates[rate.currency_code as keyof typeof rates] || rate.live_rate || 0,
        last_updated: date,
      }))
    );
    setTempRates((prev) =>
      prev.map((rate) => ({
        ...rate,
        live_rate: rates[rate.currency_code as keyof typeof rates] || rate.live_rate || 0,
        last_updated: date,
      }))
    );
  };

  const fetchLiveRates = async () => {
    setIsFetchingRates(true);
    setApiError("");

    try {
      // Try ExchangeRate.host (Primary - supports all 4 currencies)
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        const response = await fetch(
          "https://api.exchangerate.host/latest?base=USD&symbols=XOF,XAF,CDF,GNF",
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);

        const data = await response.json();

        if (data.success && data.rates) {
          updateRates({
            XOF: data.rates.XOF,
            XAF: data.rates.XAF,
            CDF: data.rates.CDF,
            GNF: data.rates.GNF
          }, data.date);
          setIsFetchingRates(false);
          return;
        }
      } catch (error) {
        console.log("ExchangeRate.host failed, trying Fawaz API...");
      }

      // Try Fawaz Ahmed's Currency API (Backup)
      try {
        const response = await fetch(
          "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json"
        );
        const data = await response.json();

        if (data.usd) {
          updateRates({
            XOF: data.usd.xof,
            XAF: data.usd.xaf,
            CDF: data.usd.cdf,
            GNF: data.usd.gnf
          }, data.date);
          setIsFetchingRates(false);
          return;
        }
      } catch (error) {
        console.log("Fawaz API failed, using fallback...");
      }

      // All APIs failed - use fallback
      useFallbackRates();
      setApiError("Using cached rates - Live API temporarily unavailable");

    } catch (error) {
      console.error("Error fetching live rates:", error);
      useFallbackRates();
      setApiError("Using cached rates - Live API temporarily unavailable");
    } finally {
      setIsFetchingRates(false);
    }
  };

  const updateSystemRates = async () => {
    setIsLoading(true);
    try {
      const response = await currency_rates_update({
        rates: tempRates.map((rate) => ({
          currency_code: rate.currency_code,
          system_rate: rate.system_rate,
        })),
      });

      if (response.status === 200) {
        setCurrencyRates(tempRates);
        setIsPopupOpen(false);
        setSave(!save);
        toast({
          title: "Success",
          description: "Currency rates updated successfully!",
        });
      }
    } catch (error) {
      console.error("Error updating rates:", error);
      toast({
        title: "Error",
        description: "Failed to update rates. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRateChange = (currencyCode: string, value: string) => {
    if (value === "" || /^\d*\.?\d{0,2}$/.test(value)) {
      setTempRates((prev) =>
        prev.map((rate) =>
          rate.currency_code === currencyCode
            ? { ...rate, system_rate: value }
            : rate
        )
      );
    }
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setTempRates(currencyRates);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closePopup();
    }
  };

  const getRateDifference = (systemRate: string, liveRate: number) => {
    if (!systemRate || !liveRate) return null;
    const diff = parseFloat(systemRate) - liveRate;
    const percentage = ((diff / liveRate) * 100).toFixed(2);
    return { diff: diff.toFixed(2), percentage };
  };

  return (
    <>
      {/* Header Display - Compact or Custom Trigger */}
      {customTrigger ? (
        customTrigger(() => setIsPopupOpen(true), currencyRates)
      ) : (
        <div
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg px-3 py-2 cursor-pointer hover:from-blue-100 hover:to-indigo-100 transition-all border border-blue-200 shadow-sm"
          onClick={() => setIsPopupOpen(true)}
        >
          <DollarSign className="h-4 w-4 text-blue-600" />
          <div className="flex items-center space-x-2 text-sm">
            <span className="font-medium text-gray-700">
              ${currencyRates[0]?.system_rate || "---"} XOF | $
              {currencyRates[1]?.system_rate || "---"} XAF
            </span>
          </div>
          <Edit3 className="h-3 w-3 text-gray-500" />
        </div>
      )}

      {/* Popup Modal */}
      {isPopupOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4"
          onClick={handleOverlayClick}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <DollarSign className="h-6 w-6 text-blue-600 mr-2" />
                  Currency Exchange Rates
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Manage system rates with live market reference
                </p>
              </div>
              <button
                onClick={closePopup}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Info Banner */}
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                <div className="flex items-start">
                  <TrendingUp className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Live rates are for reference only
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Update system rates manually to set your conversion
                      prices. Live rates update from market data
                      [web:21][web:26].
                    </p>
                  </div>
                </div>
              </div>

              {/* Refresh Button */}
              <div className="flex justify-end">
                <button
                  onClick={fetchLiveRates}
                  disabled={isFetchingRates}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${isFetchingRates ? "animate-spin" : ""
                      }`}
                  />
                  {isFetchingRates ? "Updating..." : "Refresh Live Rates"}
                </button>
              </div>

              {/* Currency Rates Table */}
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Currency
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        System Rate
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Live Reference
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wide">
                        Difference
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {tempRates.map((rate, index) => {
                      const diff = getRateDifference(
                        rate.system_rate,
                        rate.live_rate
                      );
                      return (
                        <tr
                          key={rate.currency_code}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          {/* Currency Info */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                {rate.currency_code.charAt(0)}
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900 text-sm">
                                  {rate.currency_code}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {rate.currency_name}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* System Rate Input */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col items-center gap-1">
                              <div className="text-xs text-gray-500 mb-1">
                                $1 USD →
                              </div>
                              <div className="flex items-center w-32 bg-orange-50 border-2 border-orange-200 rounded-lg px-3 py-2 focus-within:bg-white focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  placeholder="0.00"
                                  value={rate.system_rate}
                                  onChange={(e) =>
                                    handleRateChange(
                                      rate.currency_code,
                                      e.target.value
                                    )
                                  }
                                  className="w-full outline-none bg-transparent text-sm font-semibold text-gray-900 placeholder-gray-400 text-center"
                                />
                              </div>
                              <div className="text-xs font-medium text-gray-600 mt-1">
                                {rate.currency_code}
                              </div>
                            </div>
                          </td>

                          {/* Live Rate Display */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col items-center gap-1">
                              <div className="text-xs text-gray-500 mb-1">
                                $1 USD →
                              </div>
                              <div className="flex items-center w-32 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                                <span className="w-full text-sm font-semibold text-gray-700 text-center">
                                  {rate.live_rate.toFixed(2)}
                                </span>
                              </div>
                              <div className="text-xs font-medium text-gray-600 mt-1">
                                {rate.currency_code}
                              </div>
                            </div>
                          </td>

                          {/* Difference */}
                          <td className="px-6 py-4">
                            {diff ? (
                              <div className="text-center">
                                <div
                                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${parseFloat(diff.diff) > 0
                                    ? "bg-green-100 text-green-700"
                                    : parseFloat(diff.diff) < 0
                                      ? "bg-red-100 text-red-700"
                                      : "bg-gray-100 text-gray-700"
                                    }`}
                                >
                                  {parseFloat(diff.diff) > 0 ? "+" : ""}
                                  {diff.diff}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  ({parseFloat(diff.percentage) > 0 ? "+" : ""}
                                  {diff.percentage}%)
                                </div>
                              </div>
                            ) : (
                              <div className="text-center text-xs text-gray-400">
                                N/A
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Last Updated Info */}
              {tempRates[0]?.last_updated && (
                <div className="text-xs text-gray-500 text-center">
                  Live rates last updated: {tempRates[0].last_updated}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={closePopup}
                className="flex-1 px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                onClick={updateSystemRates}
                disabled={
                  isLoading || tempRates.some((rate) => !rate.system_rate)
                }
                className="flex-1 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <RefreshCw className="animate-spin h-4 w-4 mr-2" />
                    Saving...
                  </span>
                ) : (
                  "Save System Rates"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CurrencyRateManager;
