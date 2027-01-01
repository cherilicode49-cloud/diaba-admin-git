# Diaba Admin & Logistics Platform

A modern, high-performance administrative and logistics management dashboard for Diaba, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **TanStack Query**.

---

## Table of Contents
1. [Project Overview & Core Stack](#project-overview--core-stack)
2. [Recent Architectural Changes & Modules](#recent-architectural-changes--modules)
3. [Directory & Feature Architecture](#directory--feature-architecture)
4. [Step-by-Step: How to Add a New Module](#step-by-step-how-to-add-a-new-module)
   - [Step 1: Define API Endpoints (`api.config.ts`)](#step-1-define-api-endpoints-srcconfigapiconfigts)
   - [Step 2: Create the Feature Module (`src/features/<module>/`)](#step-2-create-the-feature-module-srcfeaturesmodule)
     - [2.1 Types (`types/<module>.types.ts`)](#21-types-typesmoduletypests)
     - [2.2 Custom React Query Hook (`hooks/use<Module>.ts`)](#22-custom-react-query-hook-hooksusemodulets)
     - [2.3 Dialogs & Components (`components/`)](#23-dialogs--components-components)
     - [2.4 Management Page (`pages/`)](#24-management-page-pages)
     - [2.5 Barrel Exports (`index.ts`)](#25-barrel-exports-indexts)
   - [Step 3: Register in Navigation (`Sidebar.tsx`)](#step-3-register-in-navigation-srccomponentslayoutsidebartsx)
   - [Step 4: Register Routing & Access (`adminRoutes.tsx` & `AdminLayoutWrapper.tsx`)](#step-4-register-routing--access-srcroutesadminroutestsx--srclayoutsadminlayoutwrappertsx)
   - [Step 5: Register Navbar Breadcrumb (`Navbar.tsx`)](#step-5-register-navbar-breadcrumb-srccomponentslayoutnavbartsx)
5. [UI, Form & Design System Guidelines](#ui-form--design-system-guidelines)
6. [Development & Build Commands](#development--build-commands)

---

## Project Overview & Core Stack

- **Framework**: React 18 + TypeScript + Vite
- **State Management & Caching**: TanStack Query (React Query) v5 + Redux Toolkit
- **Forms**: React Hook Form + Centralized `@/components/form` controls
- **Styling**: Tailwind CSS + shadcn/ui components + Lucide Icons
- **HTTP Client**: Axios with automatic JWT interceptors and error handling (`apiClient`)

---

## Recent Architectural Changes & Modules

### 1. Feature-Based Modular Architecture
Legacy monolithic tab files and inline API calls were migrated into clean, domain-driven modules inside `src/features/`:
- **`src/features/logistics/`**: Warehouses, Cargo Routes, Supported Countries, Country Ports, Shipping Prices, and Country Delivery Days.
- **`src/features/administration/`**: Sub-Admins, Chat Agents, Module Permissions, Platform Configurations, System Settings, and App Version Management.
- **`src/features/partners-users/`**: Vendors, Customers, Influencers.
- **`src/features/marketing/`**: App Banners, Payment Banners, and Promo Codes (with product linking via `SearchDropdown`, expiry dates, and usage quotas).
- **`src/features/support/`**: Real-time customer support chat, audio recording engine, room assignments, ticket resolution, and agent workspace.
- **`src/features/analytics/`**: Dual-submodule business intelligence engine divided into **Admin Operations Desk** and **Vendor Partner Desk**.
- **`src/features/orders/`**: Complete order lifecycle and container management with 7-stage status navigation strip, customer WhatsApp links, and shipping modes.
- **`src/features/products/`**: Products catalog directory, add/edit workspace, detail viewer, bulk Excel import/export, and verification pipeline.
- **`src/features/control-panel/`**: Master catalogs, categories, subcategories, product tags, packaging types, and product types.

### 2. Standardized Form Controls & Polished Focus States
- All modal dialogs (Add/Edit) are built using **React Hook Form** + centralized `@/components/form` components (`FormField`, `TextInput`, `SelectInput`, `TextareaInput`).
- Eliminated browser/Tailwind default harsh black outline rings (`--ring: 222.2 84% 4.9%`) by standardizing `--ring` to the warm Diaba primary brand color (`25 95% 53%`) and applying `outline: none !important` with `focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500`.

### 3. Country Delivery Days Schedules
- **Location**: `src/features/logistics/pages/CountryDeliveryDaysManagement.tsx`
- **Hook**: `src/features/logistics/hooks/useDeliveryDays.ts`
- **Features**:
  - Global Baseline delivery day estimates card on top.
  - Live country transit days per country (`/api/delivery_day_detail_list_admin/`).
  - Available countries selector for unconfigured regions (`/api/delivery_day_available_countries_admin/`).
  - Add & Update dialogs (`/api/delivery_day_detail_add_admin/`, `/api/delivery_day_detail_update_admin/`).
  - Standardized square icon actions using `<DataTable actions={actions} />`.

### 4. App Version & Force Update Management
- **Location**: `src/features/administration/pages/AppVersionManagement.tsx`
- **Hook**: `src/features/administration/hooks/useAppVersions.ts`
- **Features**:
  - Independent platform tabs for **Android (Google Play)** and **iOS (Apple App Store)** using official SVGs from `/public/svgs/`.
  - SemVer validation (`X.Y.Z`) and Minimum Version $\le$ Latest Version rules.
  - **Force Update Warning Modal** (`ForceUpdateWarningDialog.tsx`): Safety confirmation before enforcing mandatory updates.
  - **Live Mobile Mockup Preview** (`AppVersionPreviewModal.tsx`): Realistic smartphone preview reproducing the Diaba mobile e-commerce interface (*"Tout pour votre entreprise"*, categories, products, bottom navigation bar, floating update sheet, and maintenance mode screen).

### 5. Support & Real-Time Chat Workspace
- **Location**: `src/features/support/pages/AdminSupportPage.tsx` (Admin dashboard) and `src/features/support/pages/AgentSupportPage.tsx` (`/chatbox` Agent portal)
- **Hooks**:
  - `src/features/support/hooks/useSupportSocket.ts`: Unified Socket.IO lifecycle hook parameterizable by role (`admin` vs `agent`).
  - `src/features/support/hooks/useAudioRecorder.ts`: Modularized in-browser MP3 voice note recording via `lamejs` with native MediaRecorder fallback.
  - `src/features/support/hooks/useSupportRooms.ts`: TanStack Query room list management, tab filters (All, Open, Active, Resolved), room_status payload sync, and real-time socket optimistic updates.
  - `src/features/support/hooks/useChatHistory.ts`: Cached room messages with chronological ordering, pagination, and optimistic message appending.
  - `src/features/support/hooks/useChatMutations.ts`: Agent assignment, room updates (priority, resolution status, internal notes), and multipart media uploads.
- **Components & Redesign**:
  - `ChatMessageList.tsx` & `ChatMessageBubble.tsx`: Slack/Teams-inspired message bubble stream.
    - **Strict Alignment**: Customer messages are 100% on the **left** (white bubble with border and customer avatar); staff/agent/admin messages are 100% on the **right** (blue bubble with staff avatar).
    - **Hover-Only Telemetry**: Eliminated underneath timestamps; timestamps, delivery status checks, and message deletion options appear horizontally beside the bubble **only on hover** (`opacity-0 group-hover:opacity-100`).
    - **Sender Attribution**: Sender names appear once per message sequence at the top of the cluster; customer and team messages are strictly isolated from merging.
  - `ChatSidebar.tsx` & `ChatRoomCard.tsx`: Conversation list with avatar, presence indicator, unread badges, and status tabs.
  - `ChatHeader.tsx`: Active customer header with priority dropdown, agent assignment button, and resolution toggle.
  - `ChatInputBar.tsx` & `AudioRecordingBar.tsx`: Composer with auto-expanding textarea, file picker, and live recording waveform/timer UI.
  - `CustomerProfileDrawer.tsx`: Collapsible customer drawer with contact information and agent assignment history (`/chat_room_and_agent_history/`).
  - `AssignAgentDialog.tsx`: Modal to assign or reassign tickets to chat agents, powered by `POST /chat_agent_list/` displaying agent roles and workload counts.

### 6. Analytics & Business Intelligence Dashboards
- **Location**: `src/features/analytics/`
- **Architecture**: Divided into two dedicated submodules: **`admin`** and **`vendor`**.
- **Admin Analytics (`src/features/analytics/admin/`)**:
  - **`AdminDashboardOverview.tsx`**: Executive operations desk featuring live KPI telemetry (Gross Revenue, Total Orders, Active Vendors, Live Products), Revenue & Order volume trends with toggleable charts (`RevenueGrowthChart.tsx`), fulfillment pipeline distribution donut chart (`OrderStatusBreakdown.tsx`), top merchandise categories bar chart (`TopSellingCategoriesChart.tsx`), and top grossing merchant partners table (`VendorPerformanceTable.tsx`).
  - **`AdminReportsAnalytics.tsx`**: Financial & operational reports page with date-range filters (`7d`, `30d`, `this_month`, `year`) and instant CSV data export (`handleExportCsv`).
  - **Hook**: `src/features/analytics/admin/hooks/useAdminAnalytics.ts` (orchestrates `/dashboard_overview/`, `/monthly_dashboard_revenue_graph/`, `/dashboard_order_status_graph/`, and `/dashboard_platform_module_count/`).
- **Vendor Analytics (`src/features/analytics/vendor/`)**:
  - **`VendorDashboardOverview.tsx`**: Merchant partner desk featuring store revenue, orders, catalog items, pending approval counts (`VendorKpiCards.tsx`), 12-month sales curve (`VendorPerformanceChart.tsx`), store order status distribution (`VendorOrderStatusChart.tsx`), top selling items by volume (`VendorTopProductsChart.tsx`), and a recent orders stream with real-time status filtering (`VendorRecentOrdersTable.tsx`).
  - **`VendorAnalyticsPage.tsx`**: Deep-dive store traffic and conversion telemetry featuring conversion rates, store views, and volume contributions.
  - **Hook**: `src/features/analytics/vendor/hooks/useVendorAnalytics.ts` (integrates Redux vendor panel actions including `/graph_last_twelve_months_performance/`, `/graph_order_status/`, `/graph_top_products/`, `/graph_recent_orders/`, and `/pending_order_vendor_count/`).
- **Clean Replacement**: Completely eliminated legacy dead files (`tabs/DashboardOverview.tsx`, `tabs/ReportsAnalytics.tsx`, `components/dashboard/AdminAnalytics.tsx`, `components/dashboard/VendorAnalytics.tsx`, `vendor/DashboardContent.tsx`, and `vendor/VendorDashboardComponent.tsx`).

### 7. Orders & Fulfillment Lifecycle Management (Updated Flow)
- **Location**: `src/features/orders/`
- **Hooks**:
  - `src/features/orders/hooks/useOrders.ts`: Order list querying across status filters (`all_order_list_admin`), order deletion (`order_delete_admin`), and instant cash collection status toggle (`cash_status_update`).
  - `src/features/orders/hooks/useContainerRequests.ts`: Allocation requests (`all_container_request_list`) and status transitions (`container_request_status_update`).
  - `src/features/orders/hooks/useDelayNotes.ts`: Delay announcements management, vendor associations, and status toggles.
- **Dedicated Sidebar Navigation**:
  - Direct status submenu routes integrated into the primary collapsible navigation (`src/components/layout/Sidebar.tsx`):
    - 🕒 **Confirmed Orders** (`order/confirm`): Newly placed orders awaiting platform confirmation.
    - 💲 **Pending Orders** (`order/pending`): Orders pending customer checkout / settlement.
    - 📦 **In Progress** (`order/in-progress`): Orders in fulfillment, packaging, warehouse transit, and vendor preparation.
    - ✅ **Completed Orders** (`order/completed`): Successfully delivered customer orders.
    - ❌ **Failed Orders** (`order/failed`): Cancelled or payment-failed transactions.
    - ⚠️ **Order Inquiries** (`order/inquiry`): Pre-purchase customer inquiries and questions.
    - 🚢 **Container Requests** (`order/container_request`): Shipping container assignment and allocation requests.
- **Deep-Linked Detail View & New Tab Flow**:
  - Clicking any order ID or "View" action opens the comprehensive order detail page directly in a **new tab** (`window.open(`${baseRoute}/${slug}/${orderId}`, "_blank")`).
  - Router paths `/dashboard/admin/order/:subtab/:id` and `/dashboard/subadmin/order/:subtab/:id` preserve the order stage slug (`confirm`, `pending`, `in-progress`, `completed`, `failed`), ensuring the exact corresponding submenu item remains active in the sidebar upon opening.
- **Unified Inline Filter Toolbar (`TableToolbar.tsx`)**:
  - Integrated single-line fluid layout combining the text search input and all dropdown/date filters into one responsive row.
  - Controls built with centralized `@/components/form` inputs (`SelectInput` and `DatePickerInput`) with uniform `h-9` trigger heights and `h-4 flex items-center` label baseline alignment.
  - Standardized filter parameters:
    - `shipping_via`: Transport mode filter (`air`, `ship`, `express`).
    - `payment_type`: Method filter (`wave`, `orange_money`, `cash`, `bank_transfer`).
    - `sort_order` / `sort_by`: Price sorting (`asc`, `desc` by `total_price`).
    - `created_at_from` & `created_at_to`: Calendar date range inputs (`Order Date`).
    - `search_key`: Debounced search string payload sent on every keystroke.
- **Components & Subtabs**:
  - **`OrderTabsNav.tsx`**: Status bar navigation strip with icons and live order count badges.
  - **`OrderStatusBadge.tsx`**: Stage indicator with colored presence dots.
  - **`ShippingModeBadge.tsx`**: Transport mode icons (Air `Plane`, Sea `Ship`, Road `Truck`) with live currency values.
  - **`ContainerRequestTable.tsx`**: Embedded container request manager when active tab is `container_request`.
  - **`OrderDetailsPage.tsx`**: Comprehensive order workspace with customer card, direct WhatsApp integration, item warehouse status progression, and printable/downloadable invoice.
- **Pages**:
  - `OrdersManagementPage.tsx`: Primary orders directory with full status subtabs, search, phone/reference lookup, and cash collection status dialog.
  - `DelayNotesManagementPage.tsx`: Shipping delay announcements board.

### 8. Products & Catalog Management Engine
- **Location**: `src/features/products/`
- **Hooks**:
  - `src/features/products/hooks/useProducts.ts`: Server-side paginated catalog list querying (`/all_product_list_admin/`), debounced multi-field searching, category/status/shipping filters, and total records count synchronization.
  - `src/features/products/hooks/useProductDetail.ts`: Single product fetching (`/product_detail_admin/`), nested models, variants, specifications, and gallery slots.
  - `src/features/products/hooks/useProductMutations.ts`: Complete mutation lifecycle covering product creation (`/product_add_admin/`), updates (`/product_update_admin/`), deletion (`/product_delete_admin/`), verification status updates (`/product_verification_update/`), and active/inactive status switches (`/product_status_update/`).
  - `src/features/products/hooks/useProductFormLookups.ts`: Centralized lookups for categories, subcategories, vendors, countries with currencies, product tags, product types, and packaging types.
  - `src/features/products/hooks/useProductExcel.ts`: Product catalog export (`/export_product_list/`) generating downloadable `.xlsx` files and two-stage bulk spreadsheet import (`/bulk_upload/` validation and `/bulk_upload_submit/` execution).
- **Dedicated Sidebar Navigation & Subtabs**:
  - Submenu routes integrated into the primary navigation (`src/components/layout/Sidebar.tsx`):
    - 📦 **All Products** (`product`): Main catalog directory with full pagination, search, quick category filtering, status switches, and Excel operations.
    - ⏳ **Pending Products** (`product/pendingproduct`): Merchant and vendor product listings awaiting administrative review and approval.
    - 💬 **Product Inquiries** (`product/inquiry`): Customer product questions, price negotiation requests, and inquiry status management.
    - 📥 **Bulk Import Management** (`product/bulk-import`): Batch spreadsheet import logs, validation error audits, and submission histories.
    - 🌐 **YiwuGo Products** (`product/yiwugo`): Cross-border wholesale product imports synchronized from the YiwuGo marketplace.
- **Deep-Linked Routing & View Modes**:
  - Centralized in `src/routes/adminRoutes.tsx`:
    - `/dashboard/admin/product`: Primary product catalog list (`ProductsListPage.tsx`).
    - `/dashboard/admin/product/create`: New product authoring desk (`ProductFormPage.tsx` with `mode="create"`).
    - `/dashboard/admin/product/edit/:id`: Edit product workspace (`ProductFormPage.tsx` with `mode="edit"`).
    - `/dashboard/admin/product/:id`: Comprehensive product detail and preview page (`ProductDetailPage.tsx`).
- **Catalog Management & Action Controls (`ProductsListPage.tsx`)**:
  - **Modernized DataTable**: Live debounced search across `product_name`, `product_name_french`, and `product_code`, category dropdown filters, and URL query persistence.
  - **Quick Status Toggle**: Inline switch for instant Active/Inactive status toggle with optimistic feedback.
  - **Verification Badges (`ProductVerificationBadge.tsx`)**: Colored status pills with presence indicators (`Pending`, `Verified`, `Rejected`).
  - **Standardized Action Suite**: Square action buttons (`View`, `Edit`, and `Delete`) with confirmation dialog.
  - **Excel Operations Header**:
    - **Import Excel** (`ImportProductModal.tsx`): Modal with drag-and-drop spreadsheet dropzone, validation table preview via `ImportPreviewModal`, row-by-row issue reporting, and confirmation.
    - **Export Excel**: Branded button with live total catalog count badge (`totalRecords`), triggering real-time server Excel generation and file download.
- **Modular Add/Edit Product Desk (`ProductFormPage.tsx`)**:
  - Built with **React Hook Form** + centralized `@/components/form` controls, divided into 8 focused card components:
    - **`GeneralInfoCard.tsx`**: Dual-language title fields (English & French), localized descriptions, category and subcategory selection.
    - **`PricingInventoryCard.tsx`**: Unit pricing, discount percentage, computed final price, warehouse stock quantity, minimum order quantity (MOQ), and maximum order limits.
    - **`LogisticsDimensionsCard.tsx`**: Shipping modes (`By Ship`, `By Air`, `By Express`), delivery transit delay estimates, unit of measure, item dimensions (L/W/H/weight), and shipping carton metrics.
    - **`TaxonomyCard.tsx`**: Product ownership (Admin-owned vs Merchant vendor), Country of Manufacture / Origin, and **Target Sales Countries** selector:
      - **"All Countries" Top Option**: Dedicated top card with checkmark and "Select All" / "All Selected" button.
      - **Smart Payload Serialization**: Automatically serializes to `available_country: "all"` when all countries are selected, or comma-separated IDs when specific regions are chosen.
      - **Bi-Directional Deselection**: Clicking an individual country pill while "All" is active seamlessly unselects only that region while maintaining the remaining selections.
    - **`AttributesIdentifiersCard.tsx`**: Product packaging types, packaging values, materials, colors, reference codes (`refpro`, `reuser`), and product tags multiselect.
    - **`MediaGalleryCard.tsx`**: Primary featured image + up to 8 secondary gallery image uploads with file drag-and-drop, preview thumbnails, and delete actions.
    - **`SpecificationsBuilder.tsx`**: Dynamic key-value pairs builder with JSON serialization (`other_specification`).
    - **`ModelsVariantsBuilder.tsx`**: Hierarchical model and variant builder supporting variant-level pricing, sequential quantity-wise price slabs (`price_tiers`), SKU codes, and variant photos.
    - **`ProductStatusControlCard.tsx`**: Active/Inactive toggle switch, inquiry-only flag, and verification status display.
- **Product Details & Inspection Page (`ProductDetailPage.tsx`)**:
  - Multi-image gallery viewer with thumbnail carousel.
  - Quick KPI overview (Retail Price, Discount, Final Price, In-Stock, MOQ).
  - Logistics, dimensions, and carton packaging telemetry.
  - Specifications breakdown and models/variants tree view.
  - Direct administrative actions (Quick Edit link, Delete confirmation dialog, Verification status actions).

### 9. Vendor Partner Portal & Module Unification
- **Location**: `src/features/vendor/`
- **Architecture**: Modular feature following Diaba standards (`types/`, `hooks/`, `components/`, `pages/`, `index.ts`).
- **Hooks**:
  - `src/features/vendor/hooks/useVendorOrders.ts`: Server-side query for vendor order list (`/vendor_order_list_vendor/`), pending order count badge (`/pending_order_vendor_count/`), and variant status progression (`/vendor_variant_order_status_update/`).
  - `src/features/vendor/hooks/useVendorFinance.ts`: Vendor payment tracks (`/vendor_payment_track_list/`) with automatic financial telemetry derivation (`totalPayable`, `totalReceived`, and `totalPending`).
  - `src/features/vendor/hooks/useVendorProfile.ts`: Partner profile updates (`/vendor_update/`) and support ticket submissions.
- **Components**:
  - **`VendorHeader.tsx`**: Top navigation header featuring Diaba brand logo, segmented capsule pill navigation (`Overview`, `Analytics`, `Products`, `Orders` [with pending count badge], `Finance`), search trigger, and merchant partner profile dropdown menu.
  - **`VendorProfileModal.tsx`**: Partner profile management dialog built with centralized `@/components/form` inputs (`FormField`, `TextInput`, `TextareaInput`).
  - **`VendorSupportTicketModal.tsx`**: Inquiry and ticket submission modal with subject, priority, and message fields.
  - **`VendorOrderStatusDialog.tsx`**: Delivery stage confirmation dialog supporting sequential status transitions (`pending` $\rightarrow$ `Processing` $\rightarrow$ `Shipping` $\rightarrow$ `Delivered`, or `Cancelled`).
- **Pages**:
  - **`VendorDashboardOverview.tsx`**: Direct reuse of business intelligence overview from `@/features/analytics`.
  - **`VendorAnalyticsPage.tsx`**: Direct reuse of vendor conversion and traffic analytics from `@/features/analytics`.
  - **Products Module Integration**:
    - **Zero Code Duplication**: Completely reuses `src/features/products` components and pages:
      - `ProductsListPage`: Integrated with `basePath="/dashboard/vendor/products"`, `userRole="vendor"`, and `vendorId` filter calling `/vendor_product_admin/`.
      - `ProductDetailPage`: Integrated with `basePath="/dashboard/vendor/products"`, hidden admin verification actions, and deep item inspection.
      - `ProductFormPage`: Integrated with `mode="create"` / `mode="edit"`, auto-populating merchant ownership ID (`vendor: user.id`), and submitting for catalog review.
  - **`VendorOrdersPage.tsx`**: Order management workspace with fulfillment warehouse destination cards, unit/total pricing, and status progression controls.
  - **`VendorFinancePage.tsx`**: Telemetry cards (Total Payable, Settled Payouts, Outstanding Balance) + `<DataTable>` payment tracks.
  - **`VendorLayoutWrapper.tsx` & `vendorRoutes.tsx`**: Declarative nested React Router `<Outlet />` layout and route definitions (`/dashboard/vendor/dashboard`, `analytics`, `products/*`, `orders`, `finance`/`transactions`).

---

## Directory & Feature Architecture

```
src/
├── components/
│   ├── form/                                 # Centralized form inputs (React Hook Form compatible)
│   │   ├── FormField.tsx                     # Label, asterisk, hint, error container
│   │   ├── TextInput.tsx                     # Single-line input with icon & clean focus
│   │   ├── SelectInput.tsx                   # Accessible dropdown select
│   │   ├── SearchDropdown.tsx                # Async searchable dropdown with images & scroll pagination
│   │   ├── DatePickerInput.tsx               # Standardized date picker input
│   │   ├── PhoneInputField.tsx               # International phone input with validation
│   │   └── TextareaInput.tsx                 # Multiline input
│   ├── layout/
│   │   ├── MainLayout.tsx                    # Admin/SubAdmin shell layout
│   │   ├── Sidebar.tsx                       # Primary collapsible sidebar navigation
│   │   └── Navbar.tsx                        # Header breadcrumbs, user profile & logout
│   ├── table/                                # Centralized DataTable
│   │   └── DataTable.tsx                     # Table with skeleton loader, search, pagination, filters & actions
│   └── ui/                                   # Primitive UI components (Dialog, Button, Badge, Switch)
├── config/
│   └── api.config.ts                         # Base URLs, Axios instance & all API endpoint mappings
├── layouts/
│   ├── AdminLayoutWrapper.tsx                # Admin/SubAdmin <Outlet /> layout, activeModule & permission loader
│   └── VendorLayoutWrapper.tsx               # Vendor <Outlet /> layout, header, profile & ticket modals
├── routes/
│   ├── adminRoutes.tsx                       # Declarative nested <Route> tree for /dashboard/admin & /dashboard/subadmin
│   └── vendorRoutes.tsx                      # Declarative nested <Route> tree for /dashboard/vendor
└── features/
    └── <feature-name>/                       # Domain feature folder (e.g. logistics, administration)
        ├── components/                       # Feature-specific dialogs, modals & sub-views
        │   └── index.ts
        ├── hooks/                            # TanStack Query custom hooks
        │   └── index.ts
        ├── pages/                            # Top-level page views rendered by nested routes
        │   └── index.ts
        ├── types/                            # Domain TypeScript definitions
        │   └── index.ts
        └── index.ts                          # Public module interface
```

---

## Step-by-Step: How to Add a New Module

Follow this standardized procedure whenever adding a new screen, management module, or configuration panel.

### Step 1: Define API Endpoints (`src/config/api.config.ts`)

Open `src/config/api.config.ts` and add your endpoint URLs to the appropriate section under `ENDPOINTS`:

```ts
export const ENDPOINTS = {
  // ... existing groups
  MY_FEATURE: {
    LIST: "/my_feature_list/",
    CREATE: "/my_feature_create/",
    UPDATE: "/my_feature_update/",
    DELETE: "/my_feature_delete/",
  },
};
```

> **Note**: `apiClient` automatically attaches `Authorization: Bearer <token>` from local/session storage. Never call `fetch` or bare `axios` directly in components.

---

### Step 2: Create the Feature Module (`src/features/<module>/`)

Create a clean folder structure under `src/features/<module>/`:

#### 2.1 Types (`types/<module>.types.ts`)
Define the API response item, the form input schema, and any filtering types:

```ts
// src/features/<module>/types/<module>.types.ts
export interface MyItem {
  id: number;
  name: string;
  status: "Active" | "Inactive" | string;
  created_at?: string;
}

export interface MyItemFormData {
  id?: number;
  name: string;
  status?: string;
}
```

Export your types in `types/index.ts`:
```ts
export * from "./<module>.types";
```

#### 2.2 Custom React Query Hook (`hooks/use<Module>.ts`)
**Never call `apiClient` directly inside page components.** Encapsulate all queries, mutations, cache invalidations, and toast feedback inside a hook:

```ts
// src/features/<module>/hooks/use<Module>.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, ENDPOINTS } from "@/config/api.config";
import { useToast } from "@/hooks/use-toast";
import { MyItem, MyItemFormData } from "../types";

export const useMyFeature = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // 1. Fetch Query
  const itemsQuery = useQuery<MyItem[]>({
    queryKey: ["my-feature", "list"],
    queryFn: async () => {
      const res = await apiClient.get(ENDPOINTS.MY_FEATURE.LIST);
      return res.data?.data || [];
    },
  });

  // 2. Create Mutation
  const createMutation = useMutation({
    mutationFn: async (payload: MyItemFormData) => {
      const res = await apiClient.post(ENDPOINTS.MY_FEATURE.CREATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["my-feature", "list"] });
      toast({ title: "Success", description: data?.message || "Item created successfully!" });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to create item",
        variant: "destructive",
      });
    },
  });

  // 3. Update Mutation
  const updateMutation = useMutation({
    mutationFn: async (payload: MyItemFormData) => {
      const res = await apiClient.post(ENDPOINTS.MY_FEATURE.UPDATE, payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["my-feature", "list"] });
      toast({ title: "Success", description: data?.message || "Item updated successfully!" });
    },
    onError: (err: any) => {
      toast({
        title: "Error",
        description: err?.response?.data?.message || err?.message || "Failed to update item",
        variant: "destructive",
      });
    },
  });

  return {
    items: itemsQuery.data || [],
    isLoading: itemsQuery.isLoading,
    isError: itemsQuery.isError,
    error: itemsQuery.error,
    refetch: itemsQuery.refetch,
    createItem: createMutation.mutateAsync,
    updateItem: updateMutation.mutateAsync,
    isSubmitting: createMutation.isPending || updateMutation.isPending,
  };
};

export default useMyFeature;
```

Export your hook in `hooks/index.ts`:
```ts
export * from "./use<Module>";
```

#### 2.3 Dialogs & Components (`components/`)
Create dialogs with **React Hook Form** and components from `@/components/form`:

```tsx
// src/features/<module>/components/MyItemDialog.tsx
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/form";
import { MyItemFormData } from "../types";
import { Loader2 } from "lucide-react";

interface MyItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditMode: boolean;
  initialData?: MyItemFormData | null;
  onSubmit: (data: MyItemFormData) => Promise<void> | void;
  isSubmitting: boolean;
}

export const MyItemDialog: React.FC<MyItemDialogProps> = ({
  open,
  onOpenChange,
  isEditMode,
  initialData,
  onSubmit,
  isSubmitting,
}) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<MyItemFormData>({
    defaultValues: { name: "" },
  });

  useEffect(() => {
    if (open) {
      reset(initialData || { name: "" });
    }
  }, [open, initialData, reset]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900">
            {isEditMode ? "Edit Item" : "Add New Item"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-3">
          <FormField label="Item Name" required error={errors.name?.message}>
            <TextInput
              placeholder="e.g. Standard Freight"
              error={Boolean(errors.name)}
              {...register("name", { required: "Name is required" })}
            />
          </FormField>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="bg-orange-600 hover:bg-orange-700 text-white">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              {isEditMode ? "Save Changes" : "Create Item"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
```

#### 2.4 Management Page (`pages/`)
Create the page component using `<DataTable>` with the standardized `actions` prop:

```tsx
// src/features/<module>/pages/MyItemManagement.tsx
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, RefreshCw } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import { useMyFeature } from "../hooks";
import { MyItem, MyItemFormData } from "../types";
import { MyItemDialog } from "../components/MyItemDialog";

export const MyItemManagement: React.FC = () => {
  const { items, isLoading, refetch, createItem, updateItem, isSubmitting } = useMyFeature();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MyItemFormData | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const columns: DataTableColumn<MyItem>[] = [
    { header: "Name", key: "name", align: "left" },
    { header: "Status", key: "status", align: "center" },
  ];

  // Standardized Square Edit Action Button
  const actions = [
    {
      icon: Edit,
      label: "Edit Item",
      onClick: (item: MyItem) => {
        setSelectedItem(item);
        setIsEditMode(true);
        setDialogOpen(true);
      },
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ];

  const handleFormSubmit = async (data: MyItemFormData) => {
    if (isEditMode) {
      await updateItem(data);
    } else {
      await createItem(data);
    }
    setDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Items</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="h-9">
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setSelectedItem(null);
              setIsEditMode(false);
              setDialogOpen(true);
            }}
            className="h-9 bg-orange-600 hover:bg-orange-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Item
          </Button>
        </div>
      </div>

      <DataTable
        data={items}
        columns={columns}
        actions={actions}
        loading={isLoading}
        searchPlaceholder="Search items..."
        searchFields={["name"]}
      />

      <MyItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedItem}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default MyItemManagement;
```

#### 2.5 Barrel Exports (`index.ts`)
Export all pages, hooks, types, and components in `src/features/<module>/index.ts`:
```ts
export * from "./types";
export * from "./hooks";
export * from "./components";
export * from "./pages";
```

---

### Step 3: Register in Navigation (`src/components/layout/Sidebar.tsx`)

Open `src/components/layout/Sidebar.tsx`:

1. Locate `NAV_GROUPS`.
2. Under the relevant navigation group (e.g., `Administration` or `Logistics`), add your sub-item:

```tsx
{
  id: "my-items",
  label: "My Items",
  icon: FolderCheck, // Import from lucide-react
  path: "my-items",
  aliases: ["my-items", "my-item"],
  permissionModule: "settings", // Or custom permission module
},
```

3. If your route has nested parameters or is a distinct sub-route, add `"my-items"` to the `knownSubRoutes` array in `Sidebar.tsx`.

---

### Step 4: Register Routing & Access (`src/routes/adminRoutes.tsx` & `src/layouts/AdminLayoutWrapper.tsx`)

1. **Register the declarative route in `src/routes/adminRoutes.tsx`**:
   ```tsx
   import { MyItemManagement } from "@/features/<module>";

   // Inside adminChildRoutes:
   <Route path="my-items" element={<WithPermissions component={MyItemManagement} />} />
   ```

2. **Map sub-admin permissions in `src/layouts/AdminLayoutWrapper.tsx`** (if the route slug differs from the backend permission module name):
   ```ts
   const CANONICAL_MODULE_MAP: Record<string, string> = {
     // ... existing mappings
     "my-items": "settings",
   };
   ```

> **Note**: Both `/dashboard/admin/*` and `/dashboard/subadmin/*` in `src/App.tsx` share `adminChildRoutes` via `<AdminLayoutWrapper />` and React Router's `<Outlet />`. Never add `switch`-case routing in `src/components/`.

---

### Step 5: Register Navbar Breadcrumb (`src/components/layout/Navbar.tsx`)

Open `src/components/layout/Navbar.tsx` and add your route key to `routeTitleMap`:

```ts
const routeTitleMap: Record<string, { group: string; title: string }> = {
  // ... existing mappings
  "my-items": { group: "Administration", title: "My Items" },
};
```

---

## UI, Form & Design System Guidelines

1. **Brand Colors**:
   - Primary: Orange (`hsl(25 95% 53%)` / `bg-orange-600`)
   - Surface: Pure white cards with subtle border (`border-slate-200/80 shadow-2xs`)
   - Ring: Soft branded focus ring (`focus:ring-2 focus:ring-orange-500/15 focus:border-orange-500`)

2. **No Emojis for Platform Branding**:
   - Store brand SVGs in `/public/svgs/` (e.g., `/svgs/android-social-media-svgrepo-com.svg`, `/svgs/apple-logo.svg`).
   - Render via standard `<img>` tags with `object-contain`.

3. **Action Buttons**:
   - Use the standardized square action button with `size="icon"`:
     ```tsx
     className: "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs"
     ```

4. **Form Inputs**:
   - Always wrap inputs with `<FormField label="..." required error={errors.field?.message} hint="...">`.
   - Never use raw `<input>` elements in modals — use `TextInput`, `SelectInput`, `TextareaInput`, or `Switch`.

---

## Development & Build Commands

```bash
# Run local development server
npm run dev

# Run production TypeScript check & Vite build
npm run build

# Preview production build locally
npm run preview
```

> **Always run `npm run build` after introducing new modules** to verify zero TypeScript errors, valid barrel exports, and clean asset bundling.
