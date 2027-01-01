import React from "react";
import { Store, Mail, Phone, Award, MapPin, Home, Building, ShoppingCart, Heart } from "lucide-react";
import { IMAGE } from "@/config/api.config";
import { CustomerAnalytics, formatAmount } from "./types";

interface CustomerOverviewTabProps {
  customer: any;
  address: any[];
  cartdata: any[];
  wishlistdata: any[];
  analytics: CustomerAnalytics | null;
}

export const CustomerOverviewTab: React.FC<CustomerOverviewTabProps> = ({
  customer,
  address,
  cartdata,
  wishlistdata,
  analytics,
}) => {
  return (
    <div className="space-y-6 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Business Info */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Store className="w-4 h-4 text-gray-400" /> Business Information
          </h3>
          <div className="space-y-3">
            {[
              { label: "Business Name", value: customer?.name || "N/A", icon: Store },
              { label: "Contact Email", value: customer?.email || "Not provided", icon: Mail },
              {
                label: "Business Phone",
                value: customer?.mobileNumber
                  ? `${customer?.countryCode || ""} ${customer.mobileNumber}`
                  : "Not provided",
                icon: Phone,
              },
              { label: "Business Segment", value: analytics?.segment || "General", icon: Award },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <Icon className="w-4 h-4 text-gray-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-sm font-medium text-gray-900">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Addresses */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-gray-400" /> Business Addresses ({address.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {address.map((addr: any) => (
              <div key={addr.id} className="border border-gray-100 rounded-lg p-4 hover:border-teal-200 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {addr.address_type === "home" ? (
                      <Home className="w-4 h-4 text-blue-500" />
                    ) : (
                      <Building className="w-4 h-4 text-purple-500" />
                    )}
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {addr.address_type || "Address"}
                    </span>
                  </div>
                  {addr.is_default === "True" && (
                    <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">Default</span>
                  )}
                </div>
                <div className="text-sm text-gray-600 space-y-0.5">
                  <p className="font-medium text-gray-900">{addr.recipient_name}</p>
                  <p>{addr.street_address}</p>
                  <p>{addr.city}{addr.region ? `, ${addr.region}` : ""}{addr.postal_code ? ` ${addr.postal_code}` : ""}</p>
                  <p className="font-medium">{addr.country}</p>
                  {addr.mobile_number && (
                    <p className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> {addr.mobile_number}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cart */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-orange-500" /> Pending Cart ({cartdata.length} items)
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {cartdata.slice(0, 5).map((item: any) => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <img
                  src={IMAGE + item.image}
                  alt={item.product_name}
                  className="w-12 h-12 object-contain rounded-lg bg-white"
                  loading="lazy"
                  width={48}
                  height={48}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.product_name}</p>
                  <p className="text-xs text-gray-500">{item.variant_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Qty {item.quantity}</p>
                  <p className="text-sm font-bold text-gray-900">XOF {formatAmount(item.price)}</p>
                </div>
              </div>
            ))}
            {cartdata.length > 5 && (
              <p className="text-xs text-gray-400 text-center py-2">+{cartdata.length - 5} more items</p>
            )}
            {cartdata.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-8">Cart is empty</p>
            )}
          </div>
        </div>

        {/* Wishlist */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Heart className="w-4 h-4 text-pink-500" /> Interest List ({wishlistdata.length} items)
          </h3>
          <div className="grid grid-cols-2 gap-3 max-h-80 overflow-y-auto">
            {wishlistdata.slice(0, 6).map((item: any) => (
              <div key={item.id} className="bg-gray-50 rounded-lg p-3">
                <img
                  src={IMAGE + item.product_image_1}
                  alt={item.product_name}
                  className="w-full h-20 object-contain rounded-lg mb-2 bg-white"
                  loading="lazy"
                  width={120}
                  height={80}
                />
                <p className="text-xs font-medium text-gray-900 line-clamp-2">{item.product_name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(item.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
            {wishlistdata.length === 0 && (
              <p className="col-span-2 text-sm text-gray-400 text-center py-8">No wishlist items</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
