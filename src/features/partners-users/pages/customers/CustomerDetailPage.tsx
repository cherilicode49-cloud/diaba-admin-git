import React, { useState, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { Eye, Package, BarChart3, Target, Activity, AlertCircle, Loader2 } from "lucide-react";
import { fetchCustomerDetailApi } from "../../hooks/useCustomerDetail";
import {
  getCustomerPayload,
  calculateCustomerAnalytics,
  exportCustomerToExcel,
  CustomerHeader,
  CustomerStatsCards,
  B2BParametersModal,
  CustomerOverviewTab,
  CustomerOrdersTab,
  CustomerFinanceTab,
  CustomerB2BAnalyticsTab,
  CustomerActivityTab,
} from "./components";

const CustomerDetailPage: React.FC<any> = ({ permissions }: any) => {
  const { id } = useParams<any>();

  const [customerData, setCustomerData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [showCalculations, setShowCalculations] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchCustomerData = async () => {
        try {
          setLoading(true);
          const response = await fetchCustomerDetailApi(id);
          const payload = response?.data?.order_data
            ? response.data
            : (response?.data?.name || response?.data?.id)
            ? response.data
            : response;
          setCustomerData(payload);
        } catch (error) {
          console.error("Error fetching customer data", error);
        } finally {
          setLoading(false);
        }
      };
      fetchCustomerData();
    }
  }, [id]);

  const analytics = useMemo(() => {
    return calculateCustomerAnalytics(customerData);
  }, [customerData]);

  const { customer, address, orderdata, cartdata, wishlistdata } = useMemo(() => {
    return getCustomerPayload(customerData);
  }, [customerData]);

  const handleExportExcel = () => {
    exportCustomerToExcel(customerData, analytics);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 min-h-[60vh] bg-slate-50/60 rounded-2xl border border-slate-200/80 m-6 shadow-xs">
        <Loader2 className="w-10 h-10 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading customer details...</p>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Customer Not Found</h2>
          <p className="text-gray-500">The requested customer data could not be loaded.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Business Overview", icon: Eye },
    { id: "orders", label: "Purchase Orders", icon: Package },
    { id: "finance", label: "Financial Analytics", icon: BarChart3 },
    { id: "analytics", label: "B2B Analytics", icon: Target },
    { id: "activity", label: "Activity Log", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── B2B Parameters Modal ── */}
      <B2BParametersModal
        isOpen={showCalculations}
        onClose={() => setShowCalculations(false)}
        analytics={analytics}
      />

      {/* ── Standard Common Profile Header ── */}
      <CustomerHeader
        customer={customer}
        analytics={analytics}
        onOpenCalculations={() => setShowCalculations(true)}
        onExportExcel={handleExportExcel}
      />

      {/* ── Common KPI Stat Cards ── */}
      {analytics && <CustomerStatsCards analytics={analytics} />}

      {/* ── Navigation Tabs ── */}
      <div className="mx-auto px-6 pt-6">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm mb-6 overflow-x-auto">
          <nav className="flex min-w-max">
            {tabs.map(({ id: tabId, label, icon: Icon }) => (
              <button
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tabId
                    ? "border-teal-600 text-teal-700 bg-teal-50/50"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* ── Tab Panels ── */}
        {activeTab === "overview" && (
          <CustomerOverviewTab
            customer={customer}
            address={address}
            cartdata={cartdata}
            wishlistdata={wishlistdata}
            analytics={analytics}
          />
        )}

        {activeTab === "orders" && (
          <CustomerOrdersTab
            orderdata={orderdata}
            onExportExcel={handleExportExcel}
          />
        )}

        {activeTab === "finance" && analytics && (
          <CustomerFinanceTab
            orderdata={orderdata}
            analytics={analytics}
            onExportExcel={handleExportExcel}
          />
        )}

        {activeTab === "analytics" && analytics && (
          <CustomerB2BAnalyticsTab
            analytics={analytics}
            customer={customer}
            cartdata={cartdata}
            wishlistdata={wishlistdata}
            onOpenCalculations={() => setShowCalculations(true)}
            onExportExcel={handleExportExcel}
          />
        )}

        {activeTab === "activity" && (
          <CustomerActivityTab
            customer={customer}
            orderdata={orderdata}
            cartdata={cartdata}
            wishlistdata={wishlistdata}
          />
        )}
      </div>
    </div>
  );
};

export default CustomerDetailPage;
