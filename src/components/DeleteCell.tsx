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
      return "bg-red-100 text-red-800 hover:bg-red-200";
    default:
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
  }
};

export default function DeleteCell({
  item,
  apiLink,
  setSave,
  save,
  open,
  setOpen,
  content
}: any) {
  // const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleToggleStatus = async () => {
    try {
      setLoading(true);
      // 🔹 API call here (replace with your API)
      //   await fetch(`/api/agent/${item.id}/status`, {
      //     method: "PUT",
      //     headers: { "Content-Type": "application/json" },
      //     body: JSON.stringify({
      //       status: item.status === "Active" ? "Inactive" : "Active",
      //     }),
      //   });
      const resData = await apiLink({ id: item});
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

      // 🔹 Update UI after success
    //   onStatusChange(item.id, item.status === "Active" ? "Inactive" : "Active");
    //   setOpen(false);
    } catch (err) {
      console.error("Failed to update status", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {/* <DialogTrigger asChild>
        <Badge className={`${getStatusColor(item.status)} cursor-pointer`}>
          {item.status}
        </Badge>
      </DialogTrigger> */}

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
           {content}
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
