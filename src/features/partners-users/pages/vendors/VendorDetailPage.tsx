import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Layers,
  BarChart3,
  CreditCard,
  ShoppingCart,
  Loader2,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { bindActionCreators } from "redux";
import * as Action from "@/store/action/vendor";

import {
  PaymentEntry,
  NewPaymentForm,
  VendorDetail,
  OrderItem,
  AnalyticsData,
  VendorHeader,
  VendorStatsCards,
  VendorOverviewTab,
  VendorProductsTab,
  VendorAnalyticsTab,
  VendorPaymentTrackerTab,
  VendorOrdersTab,
} from "./components";

const DEFAULT_PAGE_SIZE = 10;

const VendorDetailsPage: React.FC = () => {
  const dispatch = useDispatch();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    vendor_detail_admin,
    vendor_order_list,
    vendor_product_admin,
    vendor_payment_track_create,
    vendor_payment_track_list,
    vendor_total_income,
    vendor_total_payout,
    vendor_pending_payment,
  } = bindActionCreators(Action, dispatch);

  // ── Core State ──────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [loading, setLoading] = useState<boolean>(true);
  const [save, setSave] = useState<boolean>(false);

  // ── Vendor / Order / Product Data ───────────────────────────
  const [vendorDetail, setVendorDetail] = useState<VendorDetail>({});
  const [orderData, setOrderData] = useState<OrderItem[]>([]);
  const [productData, setProductData] = useState<any[]>([]);

  // ── Financial Totals from APIs ───────────────────────────────
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [totalPayout, setTotalPayout] = useState<number>(0);
  const [pendingPayment, setPendingPayment] = useState<number>(0);

  // ── Payment Tracker State ───────────────────────────────────
  const [paymentEntries, setPaymentEntries] = useState<PaymentEntry[]>([]);
  const [paymentTotalCount, setPaymentTotalCount] = useState<number>(0);
  const [paymentPage, setPaymentPage] = useState<number>(1);
  const [paymentLoading, setPaymentLoading] = useState<boolean>(false);
  const paymentPageSize = DEFAULT_PAGE_SIZE;

  // ── Payment Modal State ─────────────────────────────────────
  const [showPaymentForm, setShowPaymentForm] = useState<boolean>(false);
  const [formSubmitting, setFormSubmitting] = useState<boolean>(false);
  const [newPayment, setNewPayment] = useState<NewPaymentForm>({
    currency: "XOF",
    amount: "",
    description: "",
  });

  // ─────────────────────────────────────────────────────────────
  // Fetch all initial data on mount / id change
  // ─────────────────────────────────────────────────────────────
  const [productPage, setProductPage] = useState(1);
  const [productTotalRecords, setProductTotalRecords] = useState(0);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productPageSize, setProductPageSize] = useState(10);

  const [loadedTabs, setLoadedTabs] = useState<{
    products: boolean;
    orders: boolean;
    finance: boolean;
  }>({ products: false, orders: false, finance: false });

  useEffect(() => {
    if (!id) return;
    setLoadedTabs({ products: false, orders: false, finance: false });

    const fetchDetail = async () => {
      setLoading(true);
      try {
        const resData = await vendor_detail_admin({ vendor: id });
        if (resData?.status === 200) {
          setVendorDetail(resData?.data?.data || {});
        }
      } catch (error) {
        console.error("Error fetching vendor detail:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [save, id]);

  useEffect(() => {
    if (!id) return;

    if (activeTab === "products" && !loadedTabs.products) {
      setLoadedTabs((prev) => ({ ...prev, products: true }));
      vendor_product_admin({
        vendor: id,
        page_number: productPage,
        row_data: productPageSize,
      })
        .then((resProductData: any) => {
          if (resProductData?.status === 200) {
            setProductData(resProductData?.data?.data || []);
            setProductTotalRecords(resProductData?.data?.total_records || 0);
            setProductTotalPages(resProductData?.data?.total_pages || 1);
          }
        })
        .catch((err: any) => console.error("Error fetching vendor products:", err));
    }

    if ((activeTab === "analytics" || activeTab === "payments") && !loadedTabs.finance) {
      setLoadedTabs((prev) => ({ ...prev, finance: true }));
      Promise.all([
        vendor_total_income({ vendor: id }),
        vendor_total_payout({ vendor: id }),
        vendor_pending_payment({ vendor: id }),
      ])
        .then(([resIncome, resPayout, resPending]: any[]) => {
          if (resIncome?.status === 200) {
            setTotalIncome(parseFloat(resIncome?.data?.total_income) || 0);
          }
          if (resPayout?.status === 200) {
            setTotalPayout(parseFloat(resPayout?.data?.total_payout) || 0);
          }
          if (resPending?.status === 200) {
            setPendingPayment(parseFloat(resPending?.data?.pending_payment) || 0);
          }
        })
        .catch((err: any) => console.error("Error fetching vendor finance:", err));
    }

    if (activeTab !== "orders" || loadedTabs.orders) return;
    setLoadedTabs((prev) => ({ ...prev, orders: true }));

    const fetchOrders = async () => {
      try {
        const resOrderData = await vendor_order_list({ vendor: id });

        if (resOrderData?.status === 200) {
          const apiData = resOrderData?.data?.data || [];

          const transformed = Object.values(
            apiData.reduce((acc: any, item: any) => {
              const { order, variant, vendor_price } = item;
              if (!order?.order_id) return acc;

              if (!acc[order.order_id]) {
                acc[order.order_id] = {
                  order_id: order.order_id,
                  payment_id: order.payment_id,
                  order_status: order.order_status,
                  payment_type: order.payment_type,
                  shipping_via: order.shipping_via,
                  created_at: order.created_at,
                  grand_total: 0,
                  vendor_total: 0,
                  customer: {
                    name: order.customer?.name,
                    email: order.customer?.email,
                    phone_number: order.customer?.mobileNumber || "",
                  },
                  products: [],
                };
              }

              const customerTotal = parseFloat(variant?.total_price) || 0;
              const vendorPricePerUnit = parseFloat(vendor_price) || 0;
              const qty = parseInt(variant?.quantity, 10) || 0;
              const vendorLineTotal = vendorPricePerUnit * qty;
              const lineProfit = customerTotal - vendorLineTotal;

              acc[order.order_id].products.push({
                product_id: variant?.variant,
                product_name: `${variant.product_name}`,
                product_code: `VAR_${variant.id}`,
                status: variant.status,
                price_per_unit: parseFloat(variant.price),
                vendor_price_per_unit: vendorPricePerUnit,
                quantity: qty,
                total: customerTotal,
                vendor_total: vendorLineTotal,
                line_profit: lineProfit,
              });

              acc[order.order_id].grand_total += customerTotal;
              acc[order.order_id].vendor_total += vendorLineTotal;

              return acc;
            }, {}),
          );

          setOrderData(transformed as OrderItem[]);
        }
      } catch (error) {
        console.error("Error fetching vendor orders:", error);
      }
    };

    fetchOrders();
  }, [activeTab, id, loadedTabs]);

  // ─────────────────────────────────────────────────────────────
  // Payment Tracker fetch
  // ─────────────────────────────────────────────────────────────
  const fetchPaymentTracker = useCallback(
    async (page: number) => {
      if (!id) return;
      setPaymentLoading(true);
      try {
        const res = await vendor_payment_track_list({
          vendor: id,
          page_number: page,
          row_size: paymentPageSize,
        });
        if (res?.status === 200) {
          setPaymentEntries(res?.data?.data || []);
          setPaymentTotalCount(res?.data?.total_data || 0);
        }
      } catch (error) {
        console.error("Error fetching payment tracker:", error);
      } finally {
        setPaymentLoading(false);
      }
    },
    [id, paymentPageSize],
  );

  useEffect(() => {
    if (activeTab === "payments") {
      fetchPaymentTracker(paymentPage);
    }
  }, [activeTab, paymentPage, fetchPaymentTracker]);

  // ─────────────────────────────────────────────────────────────
  // Net Profit & Revenue calculations
  // ─────────────────────────────────────────────────────────────
  const totalNetRevenue = useMemo(() => {
    return orderData.reduce((sum, order) => sum + (order.grand_total || 0), 0);
  }, [orderData]);

  const totalNetProfit = useMemo(() => {
    return orderData.reduce((orderAcc, order) => {
      const orderProfit = (order.products || []).reduce(
        (prodAcc: number, product: any) => prodAcc + (product.line_profit || 0),
        0,
      );
      return orderAcc + orderProfit;
    }, 0);
  }, [orderData]);

  // ─────────────────────────────────────────────────────────────
  // Analytics
  // ─────────────────────────────────────────────────────────────
  const analytics: AnalyticsData = useMemo(() => {
    const totalProducts = productData?.length || 0;
    const activeProducts =
      productData?.filter((p) => p.status === "Active").length || 0;
    const categories = [
      ...new Set(productData?.map((p) => p.category_name).filter(Boolean)),
    ];
    const subcategories = [
      ...new Set(productData?.map((p) => p.subcategory_name).filter(Boolean)),
    ];

    const variantLookup: Record<string, any> = {};
    let totalVariants = 0;
    let totalCustomerPrice = 0;
    let totalVendorPrice = 0;
    const variantAnalytics: any[] = [];

    productData?.forEach((product) => {
      product?.model_data?.forEach((model: any) => {
        model?.variant_data?.forEach((variant: any) => {
          totalVariants++;
          const customerPrice = parseFloat(variant?.price) || 0;
          const vendorPrice = parseFloat(variant?.vendor_data?.price) || 0;
          const profitMargin = customerPrice - vendorPrice;
          const profitMarginPercent =
            customerPrice > 0 ? (profitMargin / customerPrice) * 100 : 0;

          totalCustomerPrice += customerPrice;
          totalVendorPrice += vendorPrice;

          const variantData = {
            productId: product.id,
            productName: product?.product_name,
            categoryName: product?.category_name,
            subcategoryName: product?.subcategory_name,
            modelId: model?.id,
            modelName: model?.model_name || model?.name,
            variantId: variant?.id,
            variantName: variant?.name,
            customerPrice,
            vendorPrice,
            profitMargin,
            profitMarginPercent,
            quantity: parseInt(variant?.vendor_data?.quantity) || 0,
            status: variant?.vendor_data?.status || "Inactive",
            image: variant?.image,
          };

          variantLookup[variant.id] = variantData;
          variantAnalytics.push(variantData);
        });
      });
    });

    const orderAnalytics = orderData.reduce(
      (acc: any, order: any) => {
        acc.totalOrders++;
        acc.totalRevenue += order.grand_total;

        order?.products?.forEach((product: any) => {
          const variantId = product?.product_id;
          if (variantId && variantLookup[variantId]) {
            if (!acc.variantSales[variantId]) {
              acc.variantSales[variantId] = {
                quantity: 0,
                revenue: 0,
                orders: 0,
                profit: 0,
                variantDetails: variantLookup[variantId],
              };
            }
            acc.variantSales[variantId].quantity += product.quantity;
            acc.variantSales[variantId].revenue += product.total;
            acc.variantSales[variantId].profit += product.line_profit;
            acc.variantSales[variantId].orders++;
          }
        });

        return acc;
      },
      { totalOrders: 0, totalRevenue: 0, variantSales: {} },
    );

    const bestsellingVariants = Object.values<any>(
      orderAnalytics.variantSales || {},
    )
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const avgProfitMargin =
      totalCustomerPrice > 0
        ? ((totalCustomerPrice - totalVendorPrice) / totalCustomerPrice) * 100
        : 0;

    const monthlyData: Record<string, any> = {};
    orderData.forEach((order) => {
      const date = new Date(order.created_at);
      const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const monthName = date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month: monthName,
          revenue: 0,
          vendorCost: 0,
          profit: 0,
          orders: 0,
        };
      }
      monthlyData[monthKey].revenue += order.grand_total;
      monthlyData[monthKey].vendorCost += order.vendor_total;
      monthlyData[monthKey].profit += order.grand_total - order.vendor_total;
      monthlyData[monthKey].orders++;
    });

    const chartData = Object.values(monthlyData).slice(-6);

    return {
      totalProducts,
      activeProducts,
      totalVariants,
      avgProfitMargin,
      totalCustomerPrice,
      totalVendorPrice,
      orderAnalytics,
      variantAnalytics,
      bestsellingVariants,
      variantLookup,
      categories,
      subcategories,
      chartData,
    };
  }, [productData, orderData]);

  // ─────────────────────────────────────────────────────────────
  // Add Payment handler
  // ─────────────────────────────────────────────────────────────
  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPayment.amount || !newPayment.description || !id) return;

    setFormSubmitting(true);
    try {
      const res = await vendor_payment_track_create({
        vendor: id,
        payment_type: "Paid",
        currency: "XOF",
        amount: newPayment.amount,
        description: newPayment.description,
      });

      if (res?.status === 200 || res?.status === 201) {
        setNewPayment({ currency: "XOF", amount: "", description: "" });
        setShowPaymentForm(false);
        setPaymentPage(1);
        fetchPaymentTracker(1);
        setSave((prev) => !prev);
      }
    } catch (error) {
      console.error("Error creating payment:", error);
    } finally {
      setFormSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────────
  // Loading skeleton
  // ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 min-h-[60vh] bg-slate-50/60 rounded-2xl border border-slate-200/80 m-6 shadow-xs">
        <Loader2 className="w-10 h-10 animate-spin text-orange-600" />
        <p className="text-sm font-semibold text-slate-600">Loading vendor details...</p>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* ── Top Header / Profile Banner ── */}
      <VendorHeader
        vendorDetail={vendorDetail}
        onBack={() => navigate("/dashboard/admin/vendor")}
      />

      {/* ── Top 4 KPI Stat Cards ── */}
      <VendorStatsCards
        totalProducts={analytics.totalProducts}
        totalVariants={analytics.totalVariants}
        totalNetRevenue={totalNetRevenue}
        totalNetProfit={totalNetProfit}
        pendingPayment={pendingPayment}
      />

      {/* ── Tabbed Content ── */}
      <div className="mx-auto px-6 pb-12">
        {/* Tab Navigation */}
        <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs mb-8">
          <nav className="flex space-x-1.5 overflow-x-auto">
            {[
              { id: "overview", label: "Overview", icon: Building2 },
              { id: "products", label: "Products & Models", icon: Layers },
              { id: "analytics", label: "Analytics", icon: BarChart3 },
              { id: "payments", label: "Payment Tracker", icon: CreditCard },
              {
                id: "orders",
                label: `Orders (${orderData.length})`,
                icon: ShoppingCart,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === tab.id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* ── Tab 1: Overview ── */}
        {activeTab === "overview" && (
          <VendorOverviewTab
            vendorDetail={vendorDetail}
            analytics={analytics}
            totalNetRevenue={totalNetRevenue}
            totalNetProfit={totalNetProfit}
          />
        )}

        {/* ── Tab 2: Products & Models ── */}
        {activeTab === "products" && (
          <VendorProductsTab
            productData={productData}
            analytics={analytics}
            serverTotalRecords={productTotalRecords}
            serverTotalPages={productTotalPages}
            serverCurrentPage={productPage}
            serverPageSize={productPageSize}
            onServerPageChange={(p) => {
              setProductPage(p);
              setLoadedTabs((prev) => ({ ...prev, products: false }));
            }}
            onServerPageSizeChange={(s) => {
              setProductPageSize(s);
              setProductPage(1);
              setLoadedTabs((prev) => ({ ...prev, products: false }));
            }}
          />
        )}

        {/* ── Tab 3: Analytics ── */}
        {activeTab === "analytics" && (
          <VendorAnalyticsTab analytics={analytics} />
        )}

        {/* ── Tab 4: Payment Tracker ── */}
        {activeTab === "payments" && (
          <VendorPaymentTrackerTab
            totalNetRevenue={totalNetRevenue}
            totalNetProfit={totalNetProfit}
            totalPayout={totalPayout}
            pendingPayment={pendingPayment}
            paymentEntries={paymentEntries}
            paymentTotalCount={paymentTotalCount}
            paymentPage={paymentPage}
            paymentPageSize={paymentPageSize}
            paymentLoading={paymentLoading}
            onPageChange={(p) => setPaymentPage(p)}
            onAddPayment={handleAddPayment}
            showPaymentForm={showPaymentForm}
            setShowPaymentForm={setShowPaymentForm}
            formSubmitting={formSubmitting}
            newPayment={newPayment}
            setNewPayment={setNewPayment}
          />
        )}

        {/* ── Tab 5: Orders ── */}
        {activeTab === "orders" && (
          <VendorOrdersTab
            orderData={orderData}
            analytics={analytics}
          />
        )}
      </div>
    </div>
  );
};

export { VendorDetailsPage, VendorDetailsPage as VendorDetailPage };
export default VendorDetailsPage;
