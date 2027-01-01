import axios, { AxiosRequestConfig } from "axios";

// 1. Centralized Base URL configuration
// export const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "https://api-diaba.icode49solution.com/api/";
// export const CHAT_PATH =
//   import.meta.env.VITE_CHAT_PATH || "https://api-diaba.icode49solution.com/";
// export const IMAGE_BASE_URL = "";
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://api.diaba.store/api/";
export const CHAT_PATH =
  import.meta.env.VITE_CHAT_PATH || "https://api.diaba.store/";
export const IMAGE_BASE_URL = "";
// export const API_BASE_URL =
//   import.meta.env.VITE_API_BASE_URL || "http://192.168.0.43:5566/api/";
// export const CHAT_PATH =
//   import.meta.env.VITE_CHAT_PATH || "http://192.168.0.43:5566/";
// export const IMAGE_BASE_URL = "";
export const IMAGE = IMAGE_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// 1b. Centralized JWT Token Storage Helpers
const AUTH_TOKENS_KEY = "auth_tokens";

export interface StoredAuthTokens {
  access_token?: string;
  refresh_token?: string;
  token?: string;
}

export const saveAuthTokens = (tokens: StoredAuthTokens) => {
  try {
    const clean: StoredAuthTokens = {
      access_token: tokens.access_token || tokens.token,
      refresh_token: tokens.refresh_token,
      token: tokens.token || tokens.access_token,
    };
    sessionStorage.setItem(AUTH_TOKENS_KEY, JSON.stringify(clean));
    localStorage.setItem(AUTH_TOKENS_KEY, JSON.stringify(clean));
    if (clean.access_token) {
      apiClient.defaults.headers.common["Authorization"] = `Bearer ${clean.access_token}`;
    }
  } catch {
    // Ignore storage errors
  }
};

export const clearAuthTokens = () => {
  try {
    sessionStorage.removeItem(AUTH_TOKENS_KEY);
    localStorage.removeItem(AUTH_TOKENS_KEY);
    sessionStorage.removeItem("data");
    localStorage.removeItem("data");
    sessionStorage.removeItem("loginDetails");
    delete apiClient.defaults.headers.common["Authorization"];
  } catch {
    // Ignore storage errors
  }
};

export const getAccessToken = (): string | null => {
  try {
    const tokenRaw =
      sessionStorage.getItem(AUTH_TOKENS_KEY) ||
      localStorage.getItem(AUTH_TOKENS_KEY);
    if (tokenRaw) {
      const parsed = JSON.parse(tokenRaw);
      const t = parsed?.access_token || parsed?.token;
      if (t) return t;
    }

    const storedData =
      sessionStorage.getItem("data") || localStorage.getItem("data");
    if (storedData) {
      const parsed = JSON.parse(storedData);
      return (
        parsed?.access_token ||
        parsed?.token ||
        parsed?.data?.access_token ||
        parsed?.data?.token ||
        null
      );
    }
  } catch {
    // Ignore parse errors
  }
  return null;
};

export const getRefreshToken = (): string | null => {
  try {
    const tokenRaw =
      sessionStorage.getItem(AUTH_TOKENS_KEY) ||
      localStorage.getItem(AUTH_TOKENS_KEY);
    if (tokenRaw) {
      const parsed = JSON.parse(tokenRaw);
      if (parsed?.refresh_token) return parsed.refresh_token;
    }

    const storedData =
      sessionStorage.getItem("data") || localStorage.getItem("data");
    if (storedData) {
      const parsed = JSON.parse(storedData);
      return parsed?.refresh_token || parsed?.data?.refresh_token || null;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
};

const isPublicAuthUrl = (url: string = "") =>
  url.includes("admin/login") ||
  url.includes("admin_login") ||
  url.includes("vendor_login") ||
  url.includes("chat_agent_login") ||
  url.includes("vendor_register") ||
  url.includes("token_refresh") ||
  url.includes("refresh_token") ||
  url.includes("token/refresh");

// Deduplicate identical concurrent in-flight read requests (GET & read-only POSTs)
const inFlightRequests = new Map<string, Promise<any>>();
const MUTATION_URL_REGEX =
  /(create|add|update|delete|remove|upload|submit|resend|assign|approve|reject|status|export|logout|login|register|mark)/i;

const originalGet = apiClient.get.bind(apiClient);
const originalPost = apiClient.post.bind(apiClient);

apiClient.get = ((url: string, config?: AxiosRequestConfig) => {
  if (!url || config?.signal) {
    return originalGet(url, config);
  }
  const key = `GET:${url}:${JSON.stringify(config?.params ?? {})}`;
  const existing = inFlightRequests.get(key);
  if (existing) return existing;

  const promise = originalGet(url, config).finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, promise);
  return promise;
}) as typeof apiClient.get;

apiClient.post = ((url: string, data?: any, config?: AxiosRequestConfig) => {
  const isMutation =
    !url ||
    MUTATION_URL_REGEX.test(url) ||
    data instanceof FormData ||
    Boolean(config?.signal);

  if (isMutation) {
    return originalPost(url, data, config);
  }

  let serializedPayload = "";
  try {
    serializedPayload = JSON.stringify(data ?? {});
  } catch {
    return originalPost(url, data, config);
  }

  const key = `POST:${url}:${serializedPayload}:${JSON.stringify(config?.params ?? {})}`;
  const existing = inFlightRequests.get(key);
  if (existing) return existing;

  const promise = originalPost(url, data, config).finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, promise);
  return promise;
}) as typeof apiClient.post;

// 2. Request Interceptor: Auto-inject auth tokens & handle FormData correctly
apiClient.interceptors.request.use(
  (config) => {
    // Prevent empty or undefined endpoints from being called
    if (!config.url || config.url.trim() === "" || config.url === "/") {
      console.error("Attempted API call with empty endpoint:", config);
      return Promise.reject(
        new Error("API call rejected: Request URL/endpoint is empty or undefined.")
      );
    }

    // When sending FormData, delete Content-Type so the browser sets multipart/form-data with boundary
    if (config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }

    if (!isPublicAuthUrl(config.url || "")) {
      const token = getAccessToken();
      if (token && config.headers && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Concurrency handling for refresh tokens
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// 3. Response Interceptor: JWT Token Refresh (401) & Uniform Error Handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicAuthUrl(originalRequest.url || "")
    ) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest._retry = true;
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        const refreshEndpoint = ENDPOINTS.AUTH.REFRESH_TOKEN.replace(/^\/+/, "");
        const refreshUrl = `${API_BASE_URL.replace(/\/+$/, "")}/${refreshEndpoint}`;
        const response = await axios.post(refreshUrl, {
          refresh_token: refreshToken,
        });

        const respData = response.data?.data || response.data;
        const newAccessToken =
          respData?.access_token || respData?.access || respData?.token;
        const newRefreshToken =
          respData?.refresh_token || respData?.refresh || refreshToken;

        if (!newAccessToken) {
          throw new Error("No access token returned from refresh endpoint");
        }

        saveAuthTokens({
          access_token: newAccessToken,
          refresh_token: newRefreshToken,
          token: newAccessToken,
        });

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAuthTokens();
        window.dispatchEvent(new CustomEvent("auth-expired"));

        if (
          window.location.pathname !== "/" &&
          !window.location.pathname.includes("/login")
        ) {
          const loginPath = window.location.pathname.includes("/subadmin")
            ? "/login/subadmin"
            : window.location.pathname.includes("/vendor")
              ? "/login/vendor"
              : "/login/admin";
          window.location.replace(loginPath);
        }

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// 4. Centralized Endpoints Dictionary categorized by Domain
export const ENDPOINTS = {
  AUTH: {
    ADMIN_LOGIN: "/admin/login/",
    VENDOR_LOGIN: "/vendor_login/",
    VENDOR_PASSWORD_UPDATE: "/vendor_password_update/",
    CHAT_AGENT_LOGIN: "/chat_agent_login/",
    CHAT_AGENT_PASSWORD_CHANGE: "/chat_agent_password_change/",
    REFRESH_TOKEN: "/token_refresh/",
  },

  MASTERS: {
    // Categories
    CATEGORY_LIST: "/all_category_list/",
    CATEGORY_CREATE: "/category_create/",
    CATEGORY_UPDATE: "/category_update/",
    CATEGORY_STATUS_UPDATE: "/category_status_update/",
    CATEGORY_DELETE: "/category_delete/",

    // Subcategories
    SUBCATEGORY_LIST: "/all_subcategory_list/",
    SUBCATEGORY_CREATE: "/subcategory_create/",
    SUBCATEGORY_UPDATE: "/subcategory_update/",
    SUBCATEGORY_STATUS_UPDATE: "/subcategory_status_update/",
    SUBCATEGORY_DELETE: "/subcategory_delete/",

    // Super Subcategory
    SUPER_SUBCATEGORY_LIST: "/all_super_subcategory_list/",
    SUPER_SUBCATEGORY_CREATE: "/super_subcategory_create/",

    // Product Type
    PRODUCT_TYPE_LIST: "/product_type_list/",
    PRODUCT_TYPE_CREATE: "/product_type_create/",
    PRODUCT_TYPE_UPDATE: "/product_type_update/",

    // Packaging By
    PACKAGING_BY_LIST: "/product_packaging_list/",
    PACKAGING_BY_CREATE: "/product_packaging_create/",
    PACKAGING_BY_UPDATE: "/product_packaging_update/",

    // Intro Banner
    INTRO_BANNER_DATA: "/intro_banner_data/",
    INTRO_BANNER_UPDATE: "/intro_banner_update/",

    // Delivery Days
    DELIVERY_DAYS_LIST: "/all_delivery_days_list/",
    DELIVERY_DAYS_UPDATE: "/delivery_days_update/",

    // Currency Rates
    CURRENCY_RATES: "/currency_rates/",
    CURRENCY_RATES_UPDATE: "/currency_rates_update/",
  },

  PRODUCTS: {
    LIST: "/all_product_list/",
    PRICE_TIER_SAVE: "/product_price_tier_save/",
    LIST_ADMIN: "/admin/product_list/",
    DETAIL: "/admin/product_detail/",
    VENDOR_DETAIL: "/product_detail_vendor/",
    CREATE: "/product_model_variant_create/",
    UPDATE: "/product_model_variant_update/",
    DELETE: "/product_delete/",
    STATUS_UPDATE: "/product_status_update/",
    MODEL_STATUS_UPDATE: "/product_model_status_update/",
    VARIANT_STATUS_UPDATE: "/product_variant_status_update/",
    VENDOR_PRICE_CREATE: "/vendor_product_price_create/",
    VENDOR_STATUS_UPDATE: "/product_vendor_status_update/",
    ORDER_LIST: "/product_order_list/",
    MODEL_UPDATE: "/model_update/",
    VARIANT_UPDATE: "/variant_update/",
    VENDOR_VARIANT_UPDATE: "/vendor_variant_update/",
    PENDING_VERIFICATION_LIST: "/admin/pending_product_verification_list/",
    VERIFICATION_UPDATE: "/product_verification_update/",
    COUNTRY_LIST: "/all_product_country/",
    BULK_UPLOAD: "/bulk_upload/",
    BULK_UPLOAD_SUBMIT: "/bulk_upload_submit/",
    BULK_LIST: "/all_bulk_product_list/",
    EXPORT_LIST: "/admin/export_product_list/",
    YUWI_GO_LIST: "/admin/yuwi_go_product_list/",
    YIWU_GO_LIST: "/admin/yiwu_go_product_list/",
    ALL_MODEL_VARIANT_LIST: "/admin/all_product_model_variant_list/",
    VENDOR_CATEGORY_SUBCATEGORY: "/vendor_list_category_subcategory/",

    // Inquiries
    INQUIRY_LIST: "/product_inquiry_list/",
    INQUIRY_STATUS_UPDATE: "/product_inquiry_status_update/",
    INQUIRY_EXPORT: "/admin/export_product_inquiry_list/",

    // Delay Notes
    DELAY_NOTE_LIST: "/delay_note_list/",
    DELAY_NOTE_CREATE: "/delay_note_create/",
    DELAY_NOTE_UPDATE: "/delay_note_update/",
    DELAY_NOTE_STATUS_UPDATE: "/delay_note_status_update/",
    VENDOR_LIST_WITH_DELAY_NOTE: "/vendor_list_with_delay_note/",

    // Tags
    TAG_LIST: "/all_product_tag_list/",
    TAG_CREATE: "/product_tag_create/",
    TAG_UPDATE: "/product_tag_update/",
    TAG_DELETE: "/product_tag_delete/",
    PRODUCT_TAG_LIST: "/product_tag_list/",

    // Reviews
    REVIEW_LIST: "/admin/product_review_list/",
    REVIEW_CREATE: "/admin/review_create/",
  },

  ORDERS: {
    LIST: "/admin/all_order_list/",
    INQUIRY_LIST: "/admin/all_order_inquiry_list/",
    DETAIL: "/admin/order_detail/",
    STATUS_UPDATE: "/order_status_update/",
    DELETE: "/admin/order_delete/",
    EXPORT_LIST: "/admin/export_order_list/",
    VARIANT_VENDOR_LIST: "/variant_vendor_list/",
    ASSIGN_VENDOR: "/admin/vendor_order_assign/",
    ASSIGN_WAREHOUSE: "/admin/warehouse_order_assign/",
    VARIANT_ORDER_STATUS_UPDATE: "/variant_order_status_update/",
    VENDOR_VARIANT_ORDER_STATUS_UPDATE: "/vendor_variant_order_status_update/",

    // Containers
    CONTAINER_REQUEST_LIST: "/all_container_request_list/",
    CONTAINER_REQUEST_STATUS_UPDATE: "/container_request_status_update/",
    CONTAINER_TERMS_LIST: "/admin/container_terms_list/",
    CONTAINER_CREATE_UPDATE: "/container_create_update/",
    CONTAINER_ADDED_IN_ORDER: "/container_added_in_order/",
    CONTAINER_STATUS_VIEW: "/container_status_view/",
  },

  VENDORS: {
    LIST: "/all_vendor_list/",
    NAME_LIST: "/vendor_name_list/",
    REGISTER: "/vendor_register/",
    UPDATE: "/vendor_update/",
    DETAIL: "/admin/vendor_detail/",
    ORDER_LIST: "/vendor_order_list/",
    SEARCH_PRODUCT: "/vendor_search_product/",
    APPROVE_REJECT: "/vendor_approve_reject/",
    CREDENTIALS_RESEND: "/vendor_credentials_resend/",
    PRODUCT_LIST: "/admin/vendor_product/",
    EXPORT_LIST: "/admin/export_vendor_list/",
    PRODUCT_REQUEST_STATUS: "/product_request_status_update/",
    ALL_PRODUCT_REQUEST_LIST: "/all_product_request_list/",

    // Vendor Financials & Payments
    TRANSACTION_CREATE: "/vendor_transaction_create/",
    ALL_TRANSACTION_LIST: "/all_vendor_transaction_list/",
    TRANSACTION_LIST: "/vendor_transaction_list/",
    TRANSACTION_LIST_ADMIN: "/admin/vendor_transaction_list/",
    PAYMENT_TRACK_CREATE: "/vendor_payment_track_create/",
    PAYMENT_TRACK_LIST: "/vendor_payment_track_list/",
    PAYMENT_TRACK_DELETE: "/vendor_payment_track_delete/",
    TOTAL_INCOME: "/vendor_total_income/",
    TOTAL_PAYOUT: "/vendor_total_payout/",
    PENDING_PAYMENT: "/vendor_pending_payment/",
    REVENUE: "/vendor_revenue/",
  },

  CUSTOMERS: {
    LIST: "/admin/customer_list/",
    DETAIL: "/admin/customer_detail/",
    WALLET_LIST: "/admin/customer_wallet_list/",
    EXPORT_LIST: "/admin/export_customer_list/",
    FILTER_BY_COUNTRY: "/country_list_customer_filter/",
  },

  LOGISTICS: {
    // Product Types & Packaging
    PRODUCT_TYPE_LIST: "/product_type_list/",
    PRODUCT_TYPE_CREATE: "/product_type_create/",
    PRODUCT_TYPE_UPDATE: "/product_type_update/",
    PACKAGING_BY_LIST: "/product_packaging_list/",
    PACKAGING_BY_CREATE: "/product_packaging_create/",
    PACKAGING_BY_UPDATE: "/product_packaging_update/",

    // Warehouse
    WAREHOUSE_LIST: "/warehouse_list/",
    WAREHOUSE_CREATE: "/warehouse_create/",
    WAREHOUSE_UPDATE: "/warehouse_update/",
    WAREHOUSE_STATUS_UPDATE: "/warehouse_status_update/",

    // Cargo
    CARGO_LIST: "/all_cargo_list/",
    CARGO_CREATE: "/cargo_create/",
    CARGO_UPDATE: "/cargo_update/",
    CARGO_STATUS_UPDATE: "/cargo_status_update/",

    // Country Ports
    COUNTRY_PORT_LIST: "/admin/country_port_list/",
    COUNTRY_PORT_ADD: "/admin/country_port_add/",
    COUNTRY_PORT_UPDATE: "/admin/country_port_update/",
    COUNTRY_PORT_DELETE: "/admin/country_port_delete/",

    // Countries & Currency
    COUNTRY_LIST: "/admin/country_list/",
    COUNTRY_WITH_CURRENCY_LIST: "/admin/countrywithcurrency_list/",
    CREATE_COUNTRY_WITH_CURRENCY: "/create_countrywithcurrency/",
    UPDATE_COUNTRY_WITH_CURRENCY: "/update_countrywithcurrency/",
    UPDATE_COUNTRY_PRICE_BY: "/update_countrywithcurrency_price_by/",

    // Delivery Day Details per Country
    DELIVERY_DAY_DETAIL_LIST: "/admin/delivery_day_detail_list/",
    DELIVERY_DAY_AVAILABLE_COUNTRIES: "/admin/delivery_day_available_countries/",
    AVAILABLE_COUNTRIES_FOR_DELIVERY_DAY: "/admin/available_countries_for_delivery_day/",
    DELIVERY_DAY_DETAIL_ADD: "/admin/delivery_day_detail_add/",
    DELIVERY_DAY_DETAIL_UPDATE: "/admin/delivery_day_detail_update/",
    DELIVERY_DAY_DETAIL_DELETE: "/admin/delivery_day_detail_delete/",
  },

  MARKETING: {
    // App Banners
    BANNER_LIST: "/admin/banner_list/",
    BANNER_CREATE_UPDATE: "/banner_create_update/",

    // Payment Cargo Banners
    PAYMENT_CARGO_BANNER_LIST: "/all_payment_cargo_banner_list/",
    PAYMENT_CARGO_BANNER_CREATE: "/payment_cargo_banner_create/",
    PAYMENT_CARGO_BANNER_UPDATE: "/payment_cargo_banner_update/",

    // Promocodes
    PROMOCODE_LIST: "/all_promocode_list/",
    PROMOCODE_CREATE: "/promocode_create/",
    PROMOCODE_STATUS_UPDATE: "/promocode_status_update/",

    // Influencers
    INFLUENCER_LIST: "/all_influencer_list/",
    INFLUENCER_REGISTER: "/influencer_register/",
    INFLUENCER_UPDATE: "/influencer_update/",
    INFLUENCER_STATUS_UPDATE: "/influencer_status_update/",
  },

  CHAT: {
    ROOM_LIST: "/chat_room_list/",
    CHAT_HISTORY: "/chat_history/",
    CREATE_MESSAGE: "/create_message/",
    CHAT_ROOM_AND_AGENT_HISTORY: "/chat_room_and_agent_history/",
    AGENT_CHAT_ROOM_LIST: "/agent_chat_room_list/",
    SENIOR_CHAT_AGENT_LIST: "/senior_chat_agent_list/",
    CHAT_ASSIGN_TO_AGENT: "/chat_assign_to_agent/",
    CHAT_ROOM_UPDATE: "/chat_room_update/",

    // Chat Agents Management
    CHAT_AGENT_LIST: "/chat_agent_list/",
    CHAT_AGENT_REGISTER: "/chat_agent_register/",
    CHAT_AGENT_UPDATE: "/chat_agent_update/",
    CHAT_AGENT_STATUS_UPDATE: "/chat_agent_status_update/",
    CHAT_AGENT_CREDENTIALS_RESEND: "/chat_agent_credentials_resend/",
    USER_ASSIGNED_AGENT_LIST: "/user_assigned_agent_list/",
  },

  TRANSACTIONS: {
    ADMIN_TRANSACTION_LIST: "/admin/all_transaction_list/",
    CASH_STATUS_UPDATE: "/cash_status_update/",
  },

  DAILY_PRICE: {
    GET: "/daily_price/",
    UPDATE: "/daily_price_update/",
  },

  SUBADMIN: {
    LIST: "/admin/sub_admin_list/",
    REGISTER: "/admin/sub_admin_register/",
    UPDATE: "/admin/sub_admin_update/",
    DELETE: "/admin/sub_admin_delete/",
    STATUS_UPDATE: "/admin/sub_admin_status_update/",
    CREDENTIALS_RESEND: "/admin/subadmin_credentials_resend/",
    MODULE_RIGHTS: "/admin/sub_admin_module_rights/",
    MODULE_RIGHTS_LIST: "/admin/sub_admin_module_rights_list/",
    MODULE_RIGHTS_UPDATE: "/admin/sub_admin_module_rights_update/",
  },

  SETTINGS: {
    INQUIRY_SETTING: "/admin/inquiry_setting/",
    TERMS_LIST: "/terms_and_condition_list/",
    TERMS_UPDATE: "/terms_and_condition_update/",
    REFUND_LIST: "/refund_policy_list/",
    REFUND_UPDATE: "/refund_policy_update/",
    PRIVACY_LIST: "/privacy_policy_list/",
    PRIVACY_UPDATE: "/privacy_policy_update/",
    ABOUT_LIST: "/about_us_list/",
    ABOUT_UPDATE: "/about_us_update/",
    IMPORTANT_NOTE_LIST: "/important_note_list/",
    IMPORTANT_NOTE_UPDATE: "/important_note_update/",
    DYNAMIC_SETTINGS: "/admin/app_dynamic_setting/",
    DYNAMIC_SETTINGS_UPDATE: "/app_dyanmic_setting_update/",
    ADMIN_APP_VERSIONS: "/admin/app_versions/",
    APP_VERSIONS: "v1/admin/app-versions/",
  },

  DASHBOARD: {
    // Admin Analytics
    ADMIN_STATS: "/admin/dashboard/stats/",
    ADMIN_PRODUCTS_GRAPH: "/admin/dashboard/products-graph/",
    ADMIN_ORDERS_GRAPH: "/admin/dashboard/orders-graph/",
    ADMIN_CUSTOMERS_GRAPH: "/admin/dashboard/customers-graph/",
    ADMIN_VENDORS_GRAPH: "/admin/dashboard/vendors-graph/",
    ADMIN_OVERVIEW_LISTS: "/admin/dashboard/overview-lists/",
    // ADMIN_ORDERS_GRAPH: "/admin/dashboard/orders-graph/",
    // ADMIN_CUSTOMERS_GRAPH: "/admin/dashboard/customers-graph/",
    // ADMIN_VENDORS_GRAPH: "/admin/dashboard/vendors-graph/",
    // ADMIN_OVERVIEW_LISTS: "/admin/dashboard/overview-lists/",

    // Vendor Analytics
    VENDOR_COUNT: "/vendor_analytics_count/",
    VENDOR_MONTHLY_USER: "/vendor_monthly_user/",
    VENDOR_TOP_NET_PROFIT: "/top_vendor_net_profit/",
    VENDOR_CATEGORIES_WISE: "/categories_wise_vendor/",
    VENDOR_LIST_ANALYSE: "/vendor_list_analyse/",

    // Product Analytics
    PRODUCT_COUNT: "/product_analytics_count/",
    PRODUCT_MONTHLY_ADDITION: "/product_monthly_addition_graph/",
    PRODUCT_CATEGORY_ANALYSIS: "/product_category_based_analysis/",
    PRODUCT_TOP_VARIANTS: "/product_top_selling_variants/",
    PRODUCT_TOP_CART: "/product_top_add_to_cart_analysis/",
    PRODUCT_WISHLIST: "/product_wishlist_analysis/",
    PRODUCT_RECENT_INQUIRY: "/product_recent_inquiry_list_analysis/",

    // Order Analytics
    ORDER_COUNT: "/order_status_analytics_count/",
    ORDER_MONTHLY: "/order_monthly_analysis/",
    ORDER_TOP: "/top_orders_analysis/",
    ORDER_SOURCE_SHIP_BY: "/order_source_and_ship_by/",
    ORDER_CATEGORY_ANALYSIS: "/top_order_category_based_analysis/",
    ORDER_RECENT_LIST: "/order_recent_list_analysis/",

    // Customer Analytics
    CUSTOMER_COUNT: "/customer_analytics_count/",
    CUSTOMER_MONTHLY: "/monthly_customer_analysis/",
    CUSTOMER_BY_COUNTRY: "/customer_by_country_analysis/",
    CUSTOMER_TOP_SPENDERS: "/customer_top_spenders_analysis/",
    CUSTOMER_ORDER_FREQUENCY: "/customer_order_frequency_distribution_analysis/",
    CUSTOMER_RECENT_REGISTERED: "/customer_recent_registered_list_analysis/",

    // Global Dashboard Overview
    OVERVIEW: "/dashboard_overview/",
    ORDER_STATUS_GRAPH: "/dashboard_order_status_graph/",
    REVENUE_GRAPH: "/monthly_dashboard_revenue_graph/",
    MODULE_COUNTS: "/dashboard_platform_module_count/",
    APP_COUNTS: "/admin/app_counts/",
    CURRENCY_EXCHANGE: "/dashboard_currencry_exchange_rate_base/",
  },

  VENDOR_PANEL: {
    PRODUCT_REQUEST_CREATE: "/product_request_create/",
    PRODUCT_REQUEST_LIST: "/vendor_product_request_list/",
    PRODUCT_DETAIL: "/product_detail_vendor/",
    ORDER_LIST: "/vendor_order_list_vendor/",
    PENDING_ORDER_COUNT: "/pending_order_vendor_count/",
    GRAPH_ORDER_STATUS: "/graph_order_status/",
    GRAPH_TOP_PRODUCTS: "/graph_top_products/",
    GRAPH_TOP_VARIANTS: "/graph_top_variants/",
    GRAPH_RECENT_ORDERS: "/graph_recent_orders/",
    GRAPH_PERFORMANCE_12M: "/graph_last_twelve_months_performance/",
    GRAPH_PRODUCT_VERIFICATION: "/graph_product_verification_data/",
  },
} as const;

export default apiClient;
