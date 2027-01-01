

import { apiClient, ENDPOINTS, API_BASE_URL, CHAT_PATH as CONFIG_CHAT_PATH, IMAGE_BASE_URL } from "../../config/api.config";

// Legacy exports for backward compatibility
export const API = apiClient;
export const IMAGE = IMAGE_BASE_URL;
export const API_PATH = API_BASE_URL;
export const CHAT_PATH = CONFIG_CHAT_PATH;

//-----------Admin Panel-----------

// Auth
export const admin_login = (formData) => API.post(ENDPOINTS.AUTH.ADMIN_LOGIN, formData);
export const vendor_login = (formData) => API.post(ENDPOINTS.AUTH.VENDOR_LOGIN, formData);

// Masters -> Category
export const category_create = (formData) => API.post(ENDPOINTS.MASTERS.CATEGORY_CREATE, formData);
export const category_update = (formData) => API.post(ENDPOINTS.MASTERS.CATEGORY_UPDATE, formData);
export const category_status_update = (formData) => API.post(ENDPOINTS.MASTERS.CATEGORY_STATUS_UPDATE, formData);
export const category_delete = (formData) => API.post(ENDPOINTS.MASTERS.CATEGORY_DELETE, formData);
export const all_category_list = (formData) => API.post(ENDPOINTS.MASTERS.CATEGORY_LIST, formData);

// Masters -> Sub Category
export const sub_category_create = (formData) => API.post(ENDPOINTS.MASTERS.SUBCATEGORY_CREATE, formData);
export const subcategory_update = (formData) => API.post(ENDPOINTS.MASTERS.SUBCATEGORY_UPDATE, formData);
export const subcategory_status_update = (formData) => API.post(ENDPOINTS.MASTERS.SUBCATEGORY_STATUS_UPDATE, formData);
export const subcategory_delete = (formData) => API.post(ENDPOINTS.MASTERS.SUBCATEGORY_DELETE, formData);
export const all_sub_category_list = (formData) => API.post(ENDPOINTS.MASTERS.SUBCATEGORY_LIST, formData);

// Master -> Product Type
export const product_type_create = (formData) => API.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_CREATE, formData);
export const product_type_update = (formData) => API.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_UPDATE, formData);
export const all_product_type_list = (formData) => API.post(ENDPOINTS.MASTERS.PRODUCT_TYPE_LIST, formData);

// Master -> Packaging By
export const packaging_by_create = (formData) => API.post(ENDPOINTS.MASTERS.PACKAGING_BY_CREATE, formData);
export const packaging_by_update = (formData) => API.post(ENDPOINTS.MASTERS.PACKAGING_BY_UPDATE, formData);
export const all_packaging_by_list = (formData) => API.post(ENDPOINTS.MASTERS.PACKAGING_BY_LIST, formData);

// Masters -> Super Subcategory
export const super_subcategory_create = (formData) => API.post(ENDPOINTS.MASTERS.SUPER_SUBCATEGORY_CREATE, formData);
export const all_super_subcategory_list = (formData) => API.post(ENDPOINTS.MASTERS.SUPER_SUBCATEGORY_LIST, formData);

// Masters -> Intro Banner
export const intro_banner_update = (formData) => API.post(ENDPOINTS.MASTERS.INTRO_BANNER_UPDATE, formData);
export const intro_banner_data = (formData) => API.post(ENDPOINTS.MASTERS.INTRO_BANNER_DATA, formData);

// Masters -> Delivery Days
export const delivery_days_update = (formData) => API.post(ENDPOINTS.MASTERS.DELIVERY_DAYS_UPDATE, formData);
export const all_delivery_days_list = (formData) => API.post(ENDPOINTS.MASTERS.DELIVERY_DAYS_LIST, formData);

// Product
export const product_create = (formData) => API.post(ENDPOINTS.PRODUCTS.CREATE, formData);
export const product_update = (formData) => API.post(ENDPOINTS.PRODUCTS.UPDATE, formData);
export const product_delete = (formData) => API.post(ENDPOINTS.PRODUCTS.DELETE, formData);
export const all_product_list = (formData) => API.post(ENDPOINTS.PRODUCTS.LIST, formData);
export const vendor_list_category_subcategory = (formData) => API.post(ENDPOINTS.PRODUCTS.VENDOR_CATEGORY_SUBCATEGORY, formData);
export const product_detail_admin = (formData) => API.post(ENDPOINTS.PRODUCTS.DETAIL, formData);
export const product_status_update = (formData) => API.post(ENDPOINTS.PRODUCTS.STATUS_UPDATE, formData);
export const product_model_status_update = (formData) => API.post(ENDPOINTS.PRODUCTS.MODEL_STATUS_UPDATE, formData);
export const product_variant_status_update = (formData) => API.post(ENDPOINTS.PRODUCTS.VARIANT_STATUS_UPDATE, formData);
export const vendor_product_price_create = (formData) => API.post(ENDPOINTS.PRODUCTS.VENDOR_PRICE_CREATE, formData);
export const product_vendor_status_update = (formData) => API.post(ENDPOINTS.PRODUCTS.VENDOR_STATUS_UPDATE, formData);
export const product_order_list = (formData) => API.post(ENDPOINTS.PRODUCTS.ORDER_LIST, formData);
export const model_update = (formData) => API.post(ENDPOINTS.PRODUCTS.MODEL_UPDATE, formData);
export const variant_update = (formData) => API.post(ENDPOINTS.PRODUCTS.VARIANT_UPDATE, formData);
export const vendor_variant_update = (formData) => API.post(ENDPOINTS.PRODUCTS.VENDOR_VARIANT_UPDATE, formData);
export const pending_product_verification_list_admin = (formData) => API.post(ENDPOINTS.PRODUCTS.PENDING_VERIFICATION_LIST, formData);
export const product_verification_update = (formData) => API.post(ENDPOINTS.PRODUCTS.VERIFICATION_UPDATE, formData);
export const all_product_country = (formData) => API.post(ENDPOINTS.PRODUCTS.COUNTRY_LIST, formData);
export const bulk_upload = (formData) => API.post(ENDPOINTS.PRODUCTS.BULK_UPLOAD, formData);
export const bulk_upload_submit = (formData) => API.post(ENDPOINTS.PRODUCTS.BULK_UPLOAD_SUBMIT, formData);
export const all_bulk_product_list = (formData) => API.post(ENDPOINTS.PRODUCTS.BULK_LIST, formData);
export const yiwu_go_product_list_admin = (formData) => API.post(ENDPOINTS.PRODUCTS.YIWU_GO_LIST, formData);

// Inquiry Form
export const product_inquiry_status_update = (formData) => API.post(ENDPOINTS.PRODUCTS.INQUIRY_STATUS_UPDATE, formData);
export const product_inquiry_list = (formData) => API.post(ENDPOINTS.PRODUCTS.INQUIRY_LIST, formData);

// Delay Note
export const delay_note_create = (formData) => API.post(ENDPOINTS.PRODUCTS.DELAY_NOTE_CREATE, formData);
export const delay_note_list = (formData) => API.post(ENDPOINTS.PRODUCTS.DELAY_NOTE_LIST, formData);
export const vendor_list_with_delay_note = (formData) => API.post(ENDPOINTS.PRODUCTS.VENDOR_LIST_WITH_DELAY_NOTE, formData);
export const delay_note_update = (formData) => API.post(ENDPOINTS.PRODUCTS.DELAY_NOTE_UPDATE, formData);
export const delay_note_status_update = (formData) => API.post(ENDPOINTS.PRODUCTS.DELAY_NOTE_STATUS_UPDATE, formData);

// Tag
export const product_tag_list = (formData) => API.post(ENDPOINTS.PRODUCTS.PRODUCT_TAG_LIST, formData);
export const all_product_tag_list = (formData) => API.post(ENDPOINTS.PRODUCTS.TAG_LIST, formData);
export const product_tag_delete = (formData) => API.post(ENDPOINTS.PRODUCTS.TAG_DELETE, formData);
export const product_tag_update = (formData) => API.post(ENDPOINTS.PRODUCTS.TAG_UPDATE, formData);
export const tag_create = (formData) => API.post(ENDPOINTS.PRODUCTS.TAG_CREATE, formData);

// Transaction
export const all_transaction_list_admin = (formData) => API.post(ENDPOINTS.TRANSACTIONS.ADMIN_TRANSACTION_LIST, formData);
export const cash_status_update = (formData) => API.post(ENDPOINTS.TRANSACTIONS.CASH_STATUS_UPDATE, formData);

// Banner
export const payment_cargo_banner_create = (formData) => API.post(ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_CREATE, formData);
export const payment_cargo_banner_update = (formData) => API.post(ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_UPDATE, formData);
export const all_payment_cargo_banner_list = (formData) => API.post(ENDPOINTS.MARKETING.PAYMENT_CARGO_BANNER_LIST, formData);

// Daily Price
export const daily_price = (formData) => API.post(ENDPOINTS.DAILY_PRICE.GET, formData);
export const daily_price_update = (formData) => API.post(ENDPOINTS.DAILY_PRICE.UPDATE, formData);

// Chat 
export const chat_room_list = (formData) => API.post(ENDPOINTS.CHAT.ROOM_LIST, formData);
export const chat_history = (formData) => API.post(ENDPOINTS.CHAT.CHAT_HISTORY, formData);
export const create_message = (formData) => API.post(ENDPOINTS.CHAT.CREATE_MESSAGE, formData);
export const chat_room_and_agent_history = (formData) => API.post(ENDPOINTS.CHAT.CHAT_ROOM_AND_AGENT_HISTORY, formData);

// Country
export const create_countrywithcurrency = (formData) => API.post(ENDPOINTS.LOGISTICS.CREATE_COUNTRY_WITH_CURRENCY, formData);
export const countrywithcurrency_list_admin = (formData) => API.post(ENDPOINTS.LOGISTICS.COUNTRY_WITH_CURRENCY_LIST, formData);
export const country_list_admin = (formData) => API.post(ENDPOINTS.LOGISTICS.COUNTRY_LIST, formData);
export const update_countrywithcurrency = (formData) => API.post(ENDPOINTS.LOGISTICS.UPDATE_COUNTRY_WITH_CURRENCY, formData);
export const update_countrywithcurrency_price_by = (formData) => API.post(ENDPOINTS.LOGISTICS.UPDATE_COUNTRY_PRICE_BY, formData);

// Setting
export const terms_and_condition_list = (formData) => API.post(ENDPOINTS.SETTINGS.TERMS_LIST, formData);
export const refund_policy_list = (formData) => API.post(ENDPOINTS.SETTINGS.REFUND_LIST, formData);
export const privacy_policy_list = (formData) => API.post(ENDPOINTS.SETTINGS.PRIVACY_LIST, formData);
export const about_us_list = (formData) => API.post(ENDPOINTS.SETTINGS.ABOUT_LIST, formData);
export const about_us_update = (formData) => API.post(ENDPOINTS.SETTINGS.ABOUT_UPDATE, formData);
export const privacy_policy_update = (formData) => API.post(ENDPOINTS.SETTINGS.PRIVACY_UPDATE, formData);
export const refund_policy_update = (formData) => API.post(ENDPOINTS.SETTINGS.REFUND_UPDATE, formData);
export const terms_and_condition_update = (formData) => API.post(ENDPOINTS.SETTINGS.TERMS_UPDATE, formData);
export const important_note_update = (formData) => API.post(ENDPOINTS.SETTINGS.IMPORTANT_NOTE_UPDATE, formData);
export const important_note_list = (formData) => API.post(ENDPOINTS.SETTINGS.IMPORTANT_NOTE_LIST, formData);
export const app_dyanmic_setting_update = (formData) => API.post(ENDPOINTS.SETTINGS.DYNAMIC_SETTINGS_UPDATE, formData);
export const admin_app_dynamic_setting = (formData) => API.post(ENDPOINTS.SETTINGS.DYNAMIC_SETTINGS, formData);

// Sub Admin
export const sub_admin_register = (formData) => API.post(ENDPOINTS.SUBADMIN.REGISTER, formData);
export const sub_admin_update = (formData) => API.post(ENDPOINTS.SUBADMIN.UPDATE, formData);
export const sub_admin_list = (formData) => API.post(ENDPOINTS.SUBADMIN.LIST, formData);
export const sub_admin_delete = (formData) => API.post(ENDPOINTS.SUBADMIN.DELETE, formData);
export const subadmin_credentials_resend = (formData) => API.post(ENDPOINTS.SUBADMIN.CREDENTIALS_RESEND, formData);
export const sub_admin_status_update = (formData) => API.post(ENDPOINTS.SUBADMIN.STATUS_UPDATE, formData);
export const sub_admin_module_rights_update = (formData) => API.post(ENDPOINTS.SUBADMIN.MODULE_RIGHTS_UPDATE, formData);
export const sub_admin_module_rights_list = (formData) => API.post(ENDPOINTS.SUBADMIN.MODULE_RIGHTS_LIST, formData);
export const sub_admin_module_rights = (formData) => API.post(ENDPOINTS.SUBADMIN.MODULE_RIGHTS, formData);

// Vendor 
export const vendor_register = (formData) => API.post(ENDPOINTS.VENDORS.REGISTER, formData);
export const vendor_update = (formData) => API.post(ENDPOINTS.VENDORS.UPDATE, formData);
export const vendor_name_list = (formData) => API.post(ENDPOINTS.VENDORS.NAME_LIST, formData);
export const all_vendor_list = (formData) => API.post(ENDPOINTS.VENDORS.LIST, formData);
export const vendor_credentials_resend = (formData) => API.post(ENDPOINTS.VENDORS.CREDENTIALS_RESEND, formData);
export const vendor_detail_admin = (formData) => API.post(ENDPOINTS.VENDORS.DETAIL, formData);
export const vendor_order_list = (formData) => API.post(ENDPOINTS.VENDORS.ORDER_LIST, formData);
export const product_request_status_update = (formData) => API.post(ENDPOINTS.VENDORS.PRODUCT_REQUEST_STATUS, formData);
export const vendor_search_product = (formData) => API.post(ENDPOINTS.VENDORS.SEARCH_PRODUCT, formData);
export const vendor_approve_reject = (formData) => API.post(ENDPOINTS.VENDORS.APPROVE_REJECT, formData);
export const all_product_request_list = (formData) => API.post(ENDPOINTS.VENDORS.ALL_PRODUCT_REQUEST_LIST, formData);
export const vendor_product_admin = (formData) => API.post(ENDPOINTS.VENDORS.PRODUCT_LIST, formData);
export const vendor_transaction_create = (formData) => API.post(ENDPOINTS.VENDORS.TRANSACTION_CREATE, formData);
export const all_vendor_transaction_list = (formData) => API.post(ENDPOINTS.VENDORS.ALL_TRANSACTION_LIST, formData);
export const vendor_transaction_list = (formData) => API.post(ENDPOINTS.VENDORS.TRANSACTION_LIST, formData);
export const vendor_payment_track_create = (formData) => API.post(ENDPOINTS.VENDORS.PAYMENT_TRACK_CREATE, formData);
export const vendor_payment_track_list = (formData) => API.post(ENDPOINTS.VENDORS.PAYMENT_TRACK_LIST, formData);
export const vendor_payment_track_delete = (formData) => API.post(ENDPOINTS.VENDORS.PAYMENT_TRACK_DELETE, formData);
export const vendor_total_income = (formData) => API.post(ENDPOINTS.VENDORS.TOTAL_INCOME, formData);
export const vendor_total_payout = (formData) => API.post(ENDPOINTS.VENDORS.TOTAL_PAYOUT, formData);
export const vendor_pending_payment = (formData) => API.post(ENDPOINTS.VENDORS.PENDING_PAYMENT, formData);
export const vendor_revenue = (formData) => API.post(ENDPOINTS.VENDORS.REVENUE, formData);

// Warehouse
export const warehouse_create = (formData) => API.post(ENDPOINTS.LOGISTICS.WAREHOUSE_CREATE, formData);
export const warehouse_update = (formData) => API.post(ENDPOINTS.LOGISTICS.WAREHOUSE_UPDATE, formData);
export const warehouse_list = (formData) => API.post(ENDPOINTS.LOGISTICS.WAREHOUSE_LIST, formData);
export const warehouse_status_update = (formData) => API.post(ENDPOINTS.LOGISTICS.WAREHOUSE_STATUS_UPDATE, formData);

// Customer
export const customer_list_admin = (formData) => API.post(ENDPOINTS.CUSTOMERS.LIST, formData);
export const customer_detail_admin = (formData) => API.post(ENDPOINTS.CUSTOMERS.DETAIL, formData);
export const country_list_customer_filter = (formData) => API.post(ENDPOINTS.CUSTOMERS.FILTER_BY_COUNTRY, formData);

// Order
export const all_order_list_admin = (formData) => API.post(ENDPOINTS.ORDERS.LIST, formData);
export const order_detail_admin = (formData) => API.post(ENDPOINTS.ORDERS.DETAIL, formData);
export const variant_vendor_list = (formData) => API.post(ENDPOINTS.ORDERS.VARIANT_VENDOR_LIST, formData);
export const vendor_order_assign = (formData) => API.post(ENDPOINTS.ORDERS.ASSIGN_VENDOR, formData);
export const warehouse_order_assign = (formData) => API.post(ENDPOINTS.ORDERS.ASSIGN_WAREHOUSE, formData);
export const order_status_update = (formData) => API.post(ENDPOINTS.ORDERS.STATUS_UPDATE, formData);
export const variant_order_status_update = (formData) => API.post(ENDPOINTS.ORDERS.VARIANT_ORDER_STATUS_UPDATE, formData);
export const vendor_variant_order_status_update = (formData) => API.post(ENDPOINTS.ORDERS.VENDOR_VARIANT_ORDER_STATUS_UPDATE, formData);
export const order_delete_admin = (formData) => API.post(ENDPOINTS.ORDERS.DELETE, formData);
export const container_request_status_update = (formData) => API.post(ENDPOINTS.ORDERS.CONTAINER_REQUEST_STATUS_UPDATE, formData);
export const all_container_request_list = (formData) => API.post(ENDPOINTS.ORDERS.CONTAINER_REQUEST_LIST, formData);
export const container_terms_list_admin = (formData) => API.post(ENDPOINTS.ORDERS.CONTAINER_TERMS_LIST, formData);
export const container_create_update = (formData) => API.post(ENDPOINTS.ORDERS.CONTAINER_CREATE_UPDATE, formData);
export const container_added_in_order = (formData) => API.post(ENDPOINTS.ORDERS.CONTAINER_ADDED_IN_ORDER, formData);
export const container_status_view = (formData) => API.post(ENDPOINTS.ORDERS.CONTAINER_STATUS_VIEW, formData);

// Chat Agent
export const chat_agent_register = (formData) => API.post(ENDPOINTS.CHAT.CHAT_AGENT_REGISTER, formData);
export const chat_agent_list = (formData) => API.post(ENDPOINTS.CHAT.CHAT_AGENT_LIST, formData);
export const chat_agent_update = (formData) => API.post(ENDPOINTS.CHAT.CHAT_AGENT_UPDATE, formData);
export const chat_agent_status_update = (formData) => API.post(ENDPOINTS.CHAT.CHAT_AGENT_STATUS_UPDATE, formData);
export const chat_agent_credentials_resend = (formData) => API.post(ENDPOINTS.CHAT.CHAT_AGENT_CREDENTIALS_RESEND, formData);
export const user_assigned_agent_list = (formData) => API.post(ENDPOINTS.CHAT.USER_ASSIGNED_AGENT_LIST, formData);
export const chat_agent_login = (formData) => API.post(ENDPOINTS.AUTH.CHAT_AGENT_LOGIN, formData);
export const chat_agent_password_change = (formData) => API.post(ENDPOINTS.AUTH.CHAT_AGENT_PASSWORD_CHANGE, formData);

// Currency Rate Manager
export const currency_rates_update = (formData) => API.post(ENDPOINTS.MASTERS.CURRENCY_RATES_UPDATE, formData);
export const currency_rates = (formData) => API.post(ENDPOINTS.MASTERS.CURRENCY_RATES, formData);

// Influencer
export const influencer_register = (formData) => API.post(ENDPOINTS.MARKETING.INFLUENCER_REGISTER, formData);
export const influencer_update = (formData) => API.post(ENDPOINTS.MARKETING.INFLUENCER_UPDATE, formData);
export const influencer_status_update = (formData) => API.post(ENDPOINTS.MARKETING.INFLUENCER_STATUS_UPDATE, formData);
export const all_influencer_list = (formData) => API.post(ENDPOINTS.MARKETING.INFLUENCER_LIST, formData);

// Promocode
export const promocode_create = (formData) => API.post(ENDPOINTS.MARKETING.PROMOCODE_CREATE, formData);
export const promocode_status_update = (formData) => API.post(ENDPOINTS.MARKETING.PROMOCODE_STATUS_UPDATE, formData);
export const all_promocode_list = (formData) => API.post(ENDPOINTS.MARKETING.PROMOCODE_LIST, formData);

// Cargo
export const cargo_create = (formData) => API.post(ENDPOINTS.LOGISTICS.CARGO_CREATE, formData);
export const cargo_update = (formData) => API.post(ENDPOINTS.LOGISTICS.CARGO_UPDATE, formData);
export const cargo_status_update = (formData) => API.post(ENDPOINTS.LOGISTICS.CARGO_STATUS_UPDATE, formData);
export const all_cargo_list = (formData) => API.post(ENDPOINTS.LOGISTICS.CARGO_LIST, formData);

// Banners
export const banner_list_admin = (formData) => API.post(ENDPOINTS.MARKETING.BANNER_LIST, formData);
export const banner_create_update = (formData) => API.post(ENDPOINTS.MARKETING.BANNER_CREATE_UPDATE, formData, { headers: { 'Content-Type': 'multipart/form-data' } });

// Review
export const product_review_list_admin = (formData) => API.post(ENDPOINTS.PRODUCTS.REVIEW_LIST, formData);
export const review_create_admin = (formData) => API.post(ENDPOINTS.PRODUCTS.REVIEW_CREATE, formData);

// Dashboard -> Vendor
export const vendor_analytics_count = (formData) => API.post(ENDPOINTS.DASHBOARD.VENDOR_COUNT, formData);
export const vendor_monthly_user = (formData) => API.post(ENDPOINTS.DASHBOARD.VENDOR_MONTHLY_USER, formData);
export const top_vendor_net_profit = (formData) => API.post(ENDPOINTS.DASHBOARD.VENDOR_TOP_NET_PROFIT, formData);
export const categories_wise_vendor = (formData) => API.post(ENDPOINTS.DASHBOARD.VENDOR_CATEGORIES_WISE, formData);
export const vendor_list_analyse = (formData) => API.post(ENDPOINTS.DASHBOARD.VENDOR_LIST_ANALYSE, formData);

// Dashboard -> Product
export const product_analytics_count = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_COUNT, formData);
export const product_monthly_addition_graph = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_MONTHLY_ADDITION, formData);
export const product_category_based_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_CATEGORY_ANALYSIS, formData);
export const product_top_selling_variants = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_TOP_VARIANTS, formData);
export const product_top_add_to_cart_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_TOP_CART, formData);
export const product_wishlist_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_WISHLIST, formData);
export const product_recent_inquiry_list_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.PRODUCT_RECENT_INQUIRY, formData);

// Dashboard -> Order
export const order_status_analytics_count = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_COUNT, formData);
export const order_monthly_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_MONTHLY, formData);
export const top_orders_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_TOP, formData);
export const order_source_and_ship_by = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_SOURCE_SHIP_BY, formData);
export const top_order_category_based_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_CATEGORY_ANALYSIS, formData);
export const order_recent_list_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_RECENT_LIST, formData);

// Dashboard -> Customer
export const customer_analytics_count = (formData) => API.post(ENDPOINTS.DASHBOARD.CUSTOMER_COUNT, formData);
export const monthly_customer_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.CUSTOMER_MONTHLY, formData);
export const customer_by_country_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.CUSTOMER_BY_COUNTRY, formData);
export const customer_top_spenders_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.CUSTOMER_TOP_SPENDERS, formData);
export const customer_order_frequency_distribution_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.CUSTOMER_ORDER_FREQUENCY, formData);
export const customer_recent_registered_list_analysis = (formData) => API.post(ENDPOINTS.DASHBOARD.CUSTOMER_RECENT_REGISTERED, formData);

// Dashboard -> Dashboard Overview
export const dashboard_overview = (formData) => API.post(ENDPOINTS.DASHBOARD.OVERVIEW, formData);
export const dashboard_order_status_graph = (formData) => API.post(ENDPOINTS.DASHBOARD.ORDER_STATUS_GRAPH, formData);
export const monthly_dashboard_revenue_graph = (formData) => API.post(ENDPOINTS.DASHBOARD.REVENUE_GRAPH, formData);
export const dashboard_platform_module_count = (formData) => API.post(ENDPOINTS.DASHBOARD.MODULE_COUNTS, formData);
export const dashboard_currencry_exchange_rate_base = (formData) => API.post(ENDPOINTS.DASHBOARD.CURRENCY_EXCHANGE, formData);

//-----------Vendor Panel-----------
export const product_request_create = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.PRODUCT_REQUEST_CREATE, formData);
export const vendor_product_request_list = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.PRODUCT_REQUEST_LIST, formData);
export const product_detail_vendor = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.PRODUCT_DETAIL, formData);
export const vendor_order_list_vendor = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.ORDER_LIST, formData);
export const pending_order_vendor_count = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.PENDING_ORDER_COUNT, formData);

export const graph_order_status = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.GRAPH_ORDER_STATUS, formData);
export const graph_top_products = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.GRAPH_TOP_PRODUCTS, formData);
export const graph_top_variants = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.GRAPH_TOP_VARIANTS, formData);
export const graph_recent_orders = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.GRAPH_RECENT_ORDERS, formData);
export const graph_last_twelve_months_performance = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.GRAPH_PERFORMANCE_12M, formData);
export const graph_product_verification_data = (formData) => API.post(ENDPOINTS.VENDOR_PANEL.GRAPH_PRODUCT_VERIFICATION, formData);

//-----------Chat Agent Panel-----------
export const agent_chat_room_list = (formData) => API.post(ENDPOINTS.CHAT.AGENT_ROOM_LIST, formData);
export const senior_chat_agent_list = (formData) => API.post(ENDPOINTS.CHAT.SENIOR_CHAT_AGENT_LIST, formData);
export const chat_assign_to_agent = (formData) => API.post(ENDPOINTS.CHAT.CHAT_ASSIGN_TO_AGENT, formData);
export const chat_room_update = (formData) => API.post(ENDPOINTS.CHAT.CHAT_ROOM_UPDATE, formData);
