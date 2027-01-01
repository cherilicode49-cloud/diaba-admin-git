import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const getStatusColor = (status: string) => {
  switch (status) {
    case "Active":
      return "bg-green-100 text-green-800 hover:bg-green-200";
    case "Inactive":
    case "yuwi_go":
      return "bg-red-100 text-red-800 hover:bg-red-200";
    default:
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
  }
};

export default function StatusCell({
  item,
  onStatusChange,
  apiLink,
  setSave,
  permissions,
  save,
}: any) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const displayStatus =
    item?.status === "yuwi_go" ? "Inactive" : item?.status;
  const nextStatus = item?.status === "Active" ? "Inactive" : "Active";

  const handleToggleStatus = async () => {
    try {
      setLoading(true);
      const resData = await apiLink({ id: item?.id, status: nextStatus });
      if (resData?.status === 200) {
        setSave(!save);
        toast({
          title: "Success",
          description: resData?.data?.message,
        });
        setOpen(false);
      } else {
        toast({
          title: "Error",
          description: `${resData?.message}`,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Failed to update status", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={permissions && setOpen}>
      <DialogTrigger asChild>
        <Badge className={`${getStatusColor(displayStatus)} cursor-pointer`}>
          {displayStatus}
        </Badge>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Do you want to set this as{" "}
            <span className="font-bold">
              {nextStatus}
            </span>
            ?
          </DialogTitle>
        </DialogHeader>

        <div className="flex justify-end gap-3 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            No
          </Button>
          <Button onClick={handleToggleStatus} disabled={loading}>
            {loading ? "Saving..." : "Yes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
