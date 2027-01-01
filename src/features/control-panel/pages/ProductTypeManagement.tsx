import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Package } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import { useProductTypes } from "../hooks/useProductTypes";
import { ProductTypeDialog, ProductTypeFormData } from "../components/ProductTypeDialog";

interface ProductTypeManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const ProductTypeManagement: React.FC<ProductTypeManagementProps> = ({ permissions }) => {
  const {
    productTypes,
    isLoading,
    refetch,
    createProductType,
    updateProductType,
    isCreating,
    isUpdating,
  } = useProductTypes();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProductType, setSelectedProductType] = useState<any>(null);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSave = async (data: ProductTypeFormData) => {
    try {
      if (isEditMode) {
        await updateProductType({ id: data.id, product_type: data.product_type });
      } else {
        await createProductType({ product_type: data.product_type });
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedProductType(item);
    setIsDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedProductType(null);
    setIsDialogOpen(true);
  };

  // ── Table config ───────────────────────────────────────────────────────────
  const columns: DataTableColumn[] = [
    {
      header: "Product Type",
      key: "product_type",
      align: "left",
      render: (item: any) => (
        <span className="font-semibold text-slate-900">{item.product_type}</span>
      ),
    },
  ];

  const actions = [
    permissions?.update && {
      icon: Edit,
      label: "Edit Product Type",
      onClick: (item: any) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      {/* ── Single Clean Upper Heading with Action Button ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Product Types</h1>
            <p className="text-xs text-slate-500 mt-0.5">Configure product classification types</p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Product Type
          </Button>
        )}
      </div>

      {/* ── Modular Create/Update Dialog ── */}
      <ProductTypeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedProductType}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Perfectly Aligned Common DataTable ── */}
      <DataTable
        data={productTypes}
        columns={columns}
        searchPlaceholder="Search Product Type..."
        searchFields={["product_type"]}
        actions={actions}
        loading={isLoading}
        onRefresh={() => refetch()}
        itemsPerPage={10}
      />
    </div>
  );
};

export default ProductTypeManagement;
