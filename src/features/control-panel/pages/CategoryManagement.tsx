import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, FolderTree } from "lucide-react";
import { IMAGE } from "@/config/api.config";
import DataTable, { DataTableColumn } from "@/components/table";
import DeleteCell from "@/components/DeleteCell";
import StatusCell from "@/components/StatusCell";
import { useCategories } from "../hooks/useCategories";
import { CategoryDialog } from "../components/CategoryDialog";

interface CategoryManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const CategoryManagement: React.FC<CategoryManagementProps> = ({ permissions }) => {
  const [searchKey, setSearchKey] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [rowData, setRowData] = useState(10);

  const {
    categories,
    totalRecords,
    isLoading,
    refetch,
    createCategory,
    updateCategory,
    updateCategoryStatusApi,
    deleteCategoryApi,
    isCreating,
    isUpdating,
  } = useCategories({
    search_key: searchKey || undefined,
    status: statusFilter || undefined,
    page_number: pageNumber,
    row_data: rowData,
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [deletePopup, setDeletePopup] = useState(false);
  const [deleteId, setDeleteId] = useState<any>(null);
  const [save, setSave] = useState(false);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSave = async (data: FormData) => {
    try {
      if (isEditMode) {
        await updateCategory(data);
      } else {
        await createCategory(data);
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedCategory(item);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: any) => {
    setDeletePopup(true);
    setDeleteId(id);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedCategory(null);
    setIsDialogOpen(true);
  };

  // ── Table config with balanced column widths & alignment ────────────────────
  const columns: DataTableColumn[] = [
    {
      header: "Image",
      align: "center",
      width: "12%",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <img
            src={IMAGE + item.image}
            alt={item.category}
            className="w-10 h-10 object-cover rounded-xl border border-slate-200/80 shadow-2xs"
          />
        </div>
      ),
    },
    {
      header: "Category Name",
      key: "category",
      align: "left",
      width: "32%",
      render: (item: any) => (
        <span className="font-semibold text-slate-900">{item.category}</span>
      ),
    },
    {
      header: "Category Name (FR)",
      key: "category_french",
      align: "left",
      width: "32%",
      render: (item: any) => (
        <span className="text-slate-600">{item.category_french || "-"}</span>
      ),
    },
    {
      header: "Status",
      align: "center",
      width: "12%",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <StatusCell
            item={item}
            permissions={permissions?.update}
            setSave={setSave}
            save={save}
            apiLink={updateCategoryStatusApi}
          />
        </div>
      ),
    },
  ];

  const actions = [
    permissions?.update && {
      icon: Edit,
      label: "Edit Category",
      onClick: (item: any) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
    permissions?.delete && {
      icon: Trash2,
      label: "Delete Category",
      onClick: (item: any) => handleDelete(item.id),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 rounded-lg transition-colors border border-red-200/80 shadow-2xs",
    },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <DeleteCell
        item={deleteId}
        apiLink={deleteCategoryApi}
        setSave={setSave}
        save={save}
        open={deletePopup}
        setOpen={setDeletePopup}
        content="Deleting this category will also remove all its related subcategories and products. Do you want to continue?"
      />

      {/* ── Single Clean Upper Heading with Action Button ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <FolderTree className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Categories</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage top-level store categories</p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Category
          </Button>
        )}
      </div>

      {/* ── Modular Create/Update Dialog ── */}
      <CategoryDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedCategory}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Perfectly Aligned Common DataTable ── */}
      <DataTable
        data={categories}
        columns={columns}
        filters={[
          {
            key: "status",
            label: "Status",
            options: [
              { label: "Active", value: "Active" },
              { label: "Inactive", value: "Inactive" },
            ],
          },
        ]}
        searchPlaceholder="Search Categories..."
        searchFields={["category", "category_french"]}
        searchDebounceTime={250}
        actions={actions}
        loading={isLoading}
        onRefresh={() => refetch()}
        isLoadApi={true}
        totalRecords={totalRecords}
        itemsPerPage={rowData}
        onDataLoad={(params) => {
          if (params.page_number !== undefined) setPageNumber(params.page_number);
          if (params.row_data !== undefined) setRowData(params.row_data);
          if (params.search_key !== undefined) setSearchKey(params.search_key);
          if (params.status !== undefined) setStatusFilter(params.status === "all" ? "" : params.status);
        }}
      />
    </div>
  );
};

export default CategoryManagement;
