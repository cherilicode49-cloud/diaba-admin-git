import React, { useState, useEffect } from "react";
import {
  Truck,
  Edit3,
  X,
  Save,
  Wind,
  Plane,
  Ship,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as Action from "@/store/action/deliverydays"; // update path as needed
import { bindActionCreators } from "redux";
import { useDispatch } from "react-redux";

interface DeliveryDays {
  id?: number;
  express_delivery: number | string;
  air_delivery: number | string;
  ship_delivery: number | string;
}

const deliveryTypes = [
  {
    key: "express_delivery" as keyof Omit<DeliveryDays, "id">,
    label: "Express Delivery",
    icon: Truck,
    color: "text-orange-500",
    bg: "bg-orange-50",
    border: "border-orange-200",
    focusRing: "focus:ring-orange-400",
    description: "Fast local/road delivery",
  },
  {
    key: "air_delivery" as keyof Omit<DeliveryDays, "id">,
    label: "Air Delivery",
    icon: Plane,
    color: "text-blue-500",
    bg: "bg-blue-50",
    border: "border-blue-200",
    focusRing: "focus:ring-blue-400",
    description: "International air freight",
  },
  {
    key: "ship_delivery" as keyof Omit<DeliveryDays, "id">,
    label: "Ship Delivery",
    icon: Ship,
    color: "text-teal-500",
    bg: "bg-teal-50",
    border: "border-teal-200",
    focusRing: "focus:ring-teal-400",
    description: "Sea freight / bulk cargo",
  },
];

interface DeliveryDaysManagerProps {
  customTrigger?: (openPopup: () => void, currentDays: DeliveryDays) => React.ReactNode;
}

const DeliveryDaysManager: React.FC<DeliveryDaysManagerProps> = ({ customTrigger }) => {
  const { toast } = useToast();
  const dispatch = useDispatch();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { all_delivery_days_list, delivery_days_update } = bindActionCreators(
    Action,
    dispatch
  );

  const defaultDays: DeliveryDays = {
    express_delivery: "",
    air_delivery: "",
    ship_delivery: "",
  };

  const [currentDays, setCurrentDays] = useState<DeliveryDays>(defaultDays);
  const [tempDays, setTempDays] = useState<DeliveryDays>(defaultDays);

  // Lock scroll when popup is open
  useEffect(() => {
    document.body.style.overflow = isPopupOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isPopupOpen]);

  useEffect(() => {
    fetchDeliveryDays();
  }, []);

  const fetchDeliveryDays = async () => {
    try {
      const response = await all_delivery_days_list();
      if (response.status === 200) {
        const data: DeliveryDays = {
          id: response.data.data.id,
          express_delivery: response.data.data.express_delivery,
          air_delivery: response.data.data.air_delivery,
          ship_delivery: response.data.data.ship_delivery,
        };
        setCurrentDays(data);
        setTempDays(data);
      }
    } catch (error) {
      console.error("Error fetching delivery days:", error);
    }
  };

  const handleInputChange = (key: keyof Omit<DeliveryDays, "id">, value: string) => {
    // Allow only positive integers
    if (value === "" || /^\d+$/.test(value)) {
      setTempDays((prev) => ({ ...prev, [key]: value === "" ? "" : Number(value) }));
    }
  };

  const hasChanges =
    tempDays.express_delivery !== currentDays.express_delivery ||
    tempDays.air_delivery !== currentDays.air_delivery ||
    tempDays.ship_delivery !== currentDays.ship_delivery;

  const updateDeliveryDays = async () => {
    // Validate all fields are filled
    if (!tempDays.express_delivery || !tempDays.air_delivery || !tempDays.ship_delivery) {
      toast({
        title: "Missing Values",
        description: "Please fill in all delivery day fields before saving.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        id: currentDays.id,
        express_delivery: Number(tempDays.express_delivery),
        air_delivery: Number(tempDays.air_delivery),
        ship_delivery: Number(tempDays.ship_delivery),
      };

      const response = await delivery_days_update(payload);

      if (response.status === 200) {
        setCurrentDays({ ...tempDays, id: currentDays.id });
        setIsPopupOpen(false);
        toast({
          title: "Success",
          description: "Delivery days updated successfully!",
        });
        fetchDeliveryDays();
      } else {
        throw new Error(response.message || "Failed to update delivery days");
      }
    } catch (error) {
      console.error("Error updating delivery days:", error);
      toast({
        title: "Error",
        description: "Failed to update delivery days. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const closePopup = () => {
    setIsPopupOpen(false);
    setTempDays(currentDays);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) closePopup();
  };

  return (
    <>
      {/* Header Trigger Button or Custom Trigger */}
      {customTrigger ? (
        customTrigger(() => setIsPopupOpen(true), currentDays)
      ) : (
        <div
          className="flex items-center space-x-2 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg px-3 py-2 cursor-pointer hover:from-teal-100 hover:to-blue-100 transition-all border border-teal-200 shadow-sm"
          onClick={() => setIsPopupOpen(true)}
        >
          <Truck className="h-4 w-4 text-teal-600" />
          <div className="flex items-center space-x-2 text-sm">
            <span className="font-medium text-gray-700">Delivery Days</span>
            {currentDays.express_delivery !== "" && (
              <span className="text-xs text-gray-500">
                {currentDays.express_delivery}d / {currentDays.air_delivery}d /{" "}
                {currentDays.ship_delivery}d
              </span>
            )}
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
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg transform transition-all max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-blue-50">
              <div>
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <Truck className="h-6 w-6 text-teal-600 mr-2" />
                  Delivery Days Settings
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Set estimated delivery days per shipping method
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
            <div className="p-6 space-y-5">
              {/* Info Banner */}
              <div className="bg-teal-50 border-l-4 border-teal-500 p-4 rounded-r-lg">
                <div className="flex items-start">
                  <Truck className="h-5 w-5 text-teal-600 mr-3 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Delivery Days Guidelines
                    </p>
                    <ul className="text-xs text-gray-600 mt-2 space-y-1 list-disc list-inside">
                      <li>Enter the number of business days for each delivery method</li>
                      <li>Values must be positive whole numbers</li>
                      <li>These days are shown to customers at checkout</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Delivery Day Input Fields */}
              <div className="space-y-4">
                {deliveryTypes.map(({ key, label, icon: Icon, color, bg, border, focusRing, description }) => (
                  <div
                    key={key}
                    className={`flex items-center justify-between rounded-xl p-4 border ${bg} ${border}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border ${border}`}>
                        <Icon className={`h-5 w-5 ${color}`} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{label}</p>
                        <p className="text-xs text-gray-500">{description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min={1}
                        value={tempDays[key]}
                        onChange={(e) => handleInputChange(key, e.target.value)}
                        className={`w-20 text-center text-sm font-semibold border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 ${focusRing} ${border}`}
                        placeholder="0"
                      />
                      <span className="text-xs font-medium text-gray-500">days</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex space-x-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={closePopup}
                disabled={isLoading}
                className="flex-1 px-5 py-2.5 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={updateDeliveryDays}
                disabled={isLoading || !hasChanges}
                className="flex-1 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-blue-500 text-white rounded-lg hover:from-teal-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12" cy="12" r="10"
                        stroke="currentColor" strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Saving...
                  </span>
                ) : (
                  <>
                    <Save className="inline h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DeliveryDaysManager;
