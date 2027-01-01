import React from "react";
import {
  Truck,
  DollarSign,
  Image as ImageIcon,
  SlidersHorizontal,
  Edit3,
  Calendar,
  Globe2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  MessageSquareQuote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CurrencyRateManager,
  IntroImageManager,
  InquirySettingManager,
} from "../components";

export const PlatformConfigurations: React.FC<{ permissions?: any }> = ({ permissions }) => {
  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase tracking-wider">
                Administration Parameters
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2.5">
              <SlidersHorizontal className="w-6 h-6 text-indigo-600" />
              Platform Configurations
            </h1>
            <p className="text-xs text-slate-500 max-w-2xl">
              Configure foundational platform parameters including shipping transit estimates, multi-currency live conversion rates, quotation inquiry pricing rules, and mobile app initial intro splash branding.
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Operational Parameter Modules */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* 1. Delivery Days & Shipping Timelines */}
        {/* <DeliveryDaysManager
          customTrigger={(openPopup, currentDays) => (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between hover:border-teal-300 transition-all group">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-600 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                    <Truck className="w-6 h-6" />
                  </div>
                  <Badge variant="outline" className="border-teal-200 text-teal-700 bg-teal-50/70 text-[11px] font-bold">
                    Logistics Schedules
                  </Badge>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-teal-950 transition-colors">
                    Delivery Days Estimates
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Transit schedules used to calculate estimated arrival times displayed to customers at checkout.
                  </p>
                </div>

        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Road / Express
            </span>
            <span className="text-base font-black text-slate-900">
              {currentDays.express_delivery ? `${currentDays.express_delivery}d` : "—"}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Air Freight
            </span>
            <span className="text-base font-black text-slate-900">
              {currentDays.air_delivery ? `${currentDays.air_delivery}d` : "—"}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Sea Cargo
            </span>
            <span className="text-base font-black text-slate-900">
              {currentDays.ship_delivery ? `${currentDays.ship_delivery}d` : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-6 mt-6 border-t border-slate-100">
        <Button
          type="button"
          onClick={openPopup}
          disabled={permissions?.update === false}
          className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs h-10 shadow-xs flex items-center justify-center gap-2"
        >
          <Edit3 className="w-3.5 h-3.5" />
          Edit Delivery Estimates
        </Button>
      </div>
    </div>
  )
}
/> */}

        {/* 2. Currency Rates & Exchange Multipliers */}
        <CurrencyRateManager
          customTrigger={(openPopup, currencyRates) => (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between hover:border-indigo-300 transition-all group">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                    <DollarSign className="w-6 h-6" />
                  </div>
                  <Badge variant="outline" className="border-indigo-200 text-indigo-700 bg-indigo-50/70 text-[11px] font-bold">
                    Multi-Currency
                  </Badge>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-950 transition-colors">
                    Exchange Rates
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    System exchange conversion rates applied to product prices, cargo invoices, and payments.
                  </p>
                </div>

                {/* Live Rates Preview */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700">1 USD = XOF (West Africa)</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {currencyRates[0]?.system_rate ? `${currencyRates[0].system_rate} XOF` : "---"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700">1 USD = XAF (Central Africa)</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {currencyRates[1]?.system_rate ? `${currencyRates[1].system_rate} XAF` : "---"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700">1 USD = CDF (Congo)</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {currencyRates[2]?.system_rate ? `${currencyRates[2].system_rate} CDF` : "---"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <Button
                  type="button"
                  onClick={openPopup}
                  disabled={permissions?.update === false}
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-10 shadow-xs flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Manage Currency Rates
                </Button>
              </div>
            </div>
          )}
        />

        {/* 3. Inquiry Rules & Pricing */}
        <InquirySettingManager
          disabled={permissions?.update === false}
          customTrigger={(openPopup, currentSetting) => (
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
                    Customer quotation inquiry pricing rules, free quota allowances, and billing currency.
                  </p>
                </div>

                {/* Inquiry Preview */}
                <div className="space-y-2 pt-2">
                  {currentSetting.is_free_inquiry ? (
                    <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-semibold text-emerald-800">
                        Quotations are free for all customers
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
                  onClick={openPopup}
                  disabled={permissions?.update === false}
                  className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs h-10 shadow-xs flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Configure Inquiries
                </Button>
              </div>
            </div>
          )}
        />

        {/* 4. Mobile Intro Splash Image */}
        <IntroImageManager
          customTrigger={(openPopup, currentImage) => (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between hover:border-purple-300 transition-all group">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200/80 text-purple-600 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[11px] font-bold ${currentImage?.image_url
                      ? "border-emerald-200 text-emerald-700 bg-emerald-50/70"
                      : "border-slate-200 text-slate-600 bg-slate-50"
                      }`}
                  >
                    {currentImage?.image_url ? "Active Banner Set" : "No Banner"}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-purple-950 transition-colors">
                    Intro Splash Image
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    First-screen welcoming intro banner graphic displayed to mobile app users upon initial launch.
                  </p>
                </div>

                {/* Banner Thumbnail Preview */}
                <div className="pt-2">
                  {currentImage?.image_url ? (
                    <div className="relative h-28 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={currentImage.image_url}
                        alt="Mobile Intro Banner"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent flex items-end p-2.5">
                        <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                          Active Mobile Banner
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="h-28 w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-slate-400 gap-1.5">
                      <ImageIcon className="w-6 h-6 stroke-1" />
                      <span className="text-xs font-semibold">No intro splash image uploaded</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <Button
                  type="button"
                  onClick={openPopup}
                  disabled={permissions?.update === false}
                  className="w-full rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs h-10 shadow-xs flex items-center justify-center gap-2"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Update Intro Banner
                </Button>
              </div>
            </div>
          )}
        />
      </div >

      {/* Quick Overview Info Box */}
      < div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Synchronized Global Parameters</h3>
            <p className="text-xs text-slate-500">
              Changes saved in these operational configurations immediately reflect across the customer mobile apps and administrative calculations.
            </p>
          </div>
        </div>
      </div >
    </div >
  );
};

export default PlatformConfigurations;
