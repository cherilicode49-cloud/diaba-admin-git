import React from "react";
import { User, Package, ShoppingCart, Heart, Store } from "lucide-react";

interface CustomerActivityTabProps {
  customer: any;
  orderdata: any[];
  cartdata: any[];
  wishlistdata: any[];
}

export const CustomerActivityTab: React.FC<CustomerActivityTabProps> = ({
  customer,
  orderdata,
  cartdata,
  wishlistdata,
}) => {
  const activities = [
    { date: customer?.lastLoginDate, action: "Last Business Login", type: "login", icon: User },
    { date: orderdata[0]?.created_at, action: "Latest Purchase Order", type: "order", icon: Package },
    { date: cartdata[0]?.created_at, action: "Added Items to Cart", type: "cart", icon: ShoppingCart },
    { date: wishlistdata[0]?.created_at, action: "Added to Interest List", type: "wishlist", icon: Heart },
    { date: customer?.created_at, action: "Business Account Created", type: "signup", icon: Store },
  ].filter((item) => item.date);

  const colorMap: Record<string, string> = {
    login: "bg-blue-100 text-blue-600",
    order: "bg-emerald-100 text-emerald-600",
    cart: "bg-orange-100 text-orange-600",
    wishlist: "bg-pink-100 text-pink-600",
    signup: "bg-purple-100 text-purple-600",
  };

  const descMap: Record<string, string> = {
    login: "Business customer accessed their account",
    order: "Business customer placed a wholesale order",
    cart: "Business customer added items to cart",
    wishlist: "Business customer saved items to interest list",
    signup: "Business customer registered their account",
  };

  return (
    <div className="space-y-5 pb-10">
      <h3 className="text-base font-semibold text-gray-900">Business Activity Timeline</h3>
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="space-y-5">
          {activities.map((activity, index) => {
            const Icon = activity.icon;
            return (
              <div key={index} className="flex items-start gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    colorMap[activity.type] || "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 pb-5 border-b border-gray-50 last:border-b-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-900">{activity.action}</p>
                    <span className="text-xs text-gray-400">
                      {new Date(activity.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{descMap[activity.type]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
