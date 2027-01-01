import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Box } from "lucide-react";
import DataTable, { DataTableColumn } from "@/components/table";
import { usePackaging } from "../hooks/usePackaging";
import { PackagingDialog, PackagingFormData } from "../components/PackagingDialog";

interface PackagingByManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const PackagingByManagement: React.FC<PackagingByManagementProps> = ({ permissions }) => {
  const {
    packagingList,
    isLoading,
    refetch,
    createPackaging,
    updatePackaging,
    isCreating,
    isUpdating,
  } = usePackaging();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedPackaging, setSelectedPackaging] = useState<any>(null);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSave = async (data: PackagingFormData) => {
    try {
      if (isEditMode) {
        await updatePackaging({ id: data.id, product_packaging: data.product_packaging });
      } else {
        await createPackaging({ product_packaging: data.product_packaging });
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedPackaging(item);
    setIsDialogOpen(true);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedPackaging(null);
    setIsDialogOpen(true);
  };

  const isNonEditable = (item: any) => {
    const nonEditablePackagingTypes = ["Carton", "Lot"];
    return nonEditablePackagingTypes.includes(item.product_packaging);
  };

  // ── Table config ───────────────────────────────────────────────────────────
  const columns: DataTableColumn[] = [
    {
      header: "Product Packaging",
      key: "product_packaging",
      align: "left",
      render: (item: any) => (
        <span className="font-semibold text-slate-900">{item.product_packaging}</span>
      ),
    },
  ];

  const actions = [
    permissions?.update && {
      icon: Edit,
      label: "Edit Packaging",
      onClick: (item: any) => handleEdit(item),
      disabled: (item: any) => isNonEditable(item),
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
            <Box className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Product Packaging</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage product packaging specifications</p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Packaging
          </Button>
        )}
      </div>

      {/* ── Modular Create/Update Dialog ── */}
      <PackagingDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedPackaging}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Perfectly Aligned Common DataTable ── */}
      <DataTable
        data={packagingList}
        columns={columns}
        searchPlaceholder="Search Product Packaging..."
        searchFields={["product_packaging"]}
        actions={actions}
        loading={isLoading}
        onRefresh={() => refetch()}
        itemsPerPage={10}
      />
    </div>
  );
};

export default PackagingByManagement;
