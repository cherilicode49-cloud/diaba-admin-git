import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Layers } from "lucide-react";
import { IMAGE } from "@/config/api.config";
import DataTable, { DataTableColumn } from "@/components/table";
import DeleteCell from "@/components/DeleteCell";
import StatusCell from "@/components/StatusCell";
import { useSubCategories } from "../hooks/useSubCategories";
import { SubCategoryDialog } from "../components/SubCategoryDialog";

interface SubCategoryManagementProps {
  permissions?: any;
  userRole?: string;
  loadingPermissions?: boolean;
}

export const SubCategoryManagement: React.FC<SubCategoryManagementProps> = ({ permissions }) => {
  const [searchKey, setSearchKey] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [pageNumber, setPageNumber] = useState(1);
  const [rowData, setRowData] = useState(10);

  const {
    subCategories,
    totalRecords,
    categories,
    isLoading,
    refetch,
    createSubCategory,
    updateSubCategory,
    updateSubCategoryStatusApi,
    deleteSubCategoryApi,
    isCreating,
    isUpdating,
  } = useSubCategories({
    search_key: searchKey || undefined,
    category_id: selectedCategoryId || undefined,
    page_number: pageNumber,
    row_data: rowData,
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedSubCategory, setSelectedSubCategory] = useState<any>(null);
  const [deletePopup, setDeletePopup] = useState(false);
  const [deleteId, setDeleteId] = useState<any>(null);
  const [save, setSave] = useState(false);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleSave = async (data: FormData) => {
    try {
      if (isEditMode) {
        await updateSubCategory(data);
      } else {
        await createSubCategory(data);
      }
      setIsDialogOpen(false);
    } catch {
      // Toast notifications handled by React Query hook
    }
  };

  const handleEdit = (item: any) => {
    setIsEditMode(true);
    setSelectedSubCategory(item);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: any) => {
    setDeletePopup(true);
    setDeleteId(id);
  };

  const handleOpenAdd = () => {
    setIsEditMode(false);
    setSelectedSubCategory(null);
    setIsDialogOpen(true);
  };

  // ── Table config with balanced column widths & alignment ────────────────────
  const columns: DataTableColumn[] = [

    {
      header: "Image",
      align: "center",
      width: "10%",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <img
            src={IMAGE + item.image}
            alt={item.subcategory}
            className="w-10 h-10 object-cover rounded-xl border border-slate-200/80 shadow-2xs"
          />
        </div>
      ),
    }, {
      header: "Sub Category",
      key: "subcategory",
      align: "left",
      width: "28%",
      render: (item: any) => (
        <span className="font-semibold text-slate-900">{item.subcategory}</span>
      ),
    },
    {
      header: "Sub Category (FR)",
      key: "subcategory_french",
      align: "left",
      width: "28%",
      render: (item: any) => (
        <span className="text-slate-600">{item.subcategory_french || "-"}</span>
      ),
    },
    {
      header: "Category",
      key: "category",
      align: "left",
      width: "18%",
      render: (item: any) => {
        const parent = categories.find((cat: any) => cat.id === item.category_id);
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
            {parent?.category || parent?.category_french || "-"}
          </span>
        );
      },
    },

    {
      header: "Status",
      align: "center",
      width: "10%",
      render: (item: any) => (
        <div className="flex items-center justify-center">
          <StatusCell
            item={item}
            permissions={permissions?.update}
            setSave={setSave}
            save={save}
            apiLink={updateSubCategoryStatusApi}
          />
        </div>
      ),
    },
  ];

  const actions = [
    permissions?.update && {
      icon: Edit,
      label: "Edit Subcategory",
      onClick: (item: any) => handleEdit(item),
      variant: "ghost" as const,
      size: "icon" as const,
      className:
        "h-8 w-8 text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-slate-200/80 shadow-2xs",
    },
    permissions?.delete && {
      icon: Trash2,
      label: "Delete Subcategory",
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
        apiLink={deleteSubCategoryApi}
        setSave={setSave}
        save={save}
        open={deletePopup}
        setOpen={setDeletePopup}
        content="Deleting this subcategory will also remove all its related products. Do you want to continue?"
      />

      {/* ── Single Clean Upper Heading with Action Button ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sub Categories</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage nested catalog subcategories</p>
          </div>
        </div>

        {permissions?.create && (
          <Button
            onClick={handleOpenAdd}
            className="bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add Subcategory
          </Button>
        )}
      </div>

      {/* ── Modular Create/Update Dialog ── */}
      <SubCategoryDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        isEditMode={isEditMode}
        initialData={selectedSubCategory}
        categories={categories}
        onSubmit={handleSave}
        isSubmitting={isCreating || isUpdating}
      />

      {/* ── Perfectly Aligned Common DataTable ── */}
      <DataTable
        data={subCategories}
        columns={columns}
        filters={[
          {
            key: "category_id",
            label: "Category",
            options: categories.map((cat: any) => ({
              label: cat.category || cat.category_french,
              value: String(cat.id),
            })),
          },
        ]}
        searchPlaceholder="Search Subcategories..."
        searchFields={["subcategory", "subcategory_french"]}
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
          if (params.category_id !== undefined) {
            setSelectedCategoryId(params.category_id === "all" ? "" : params.category_id);
          }
        }}
      />
    </div>
  );
};

export default SubCategoryManagement;
