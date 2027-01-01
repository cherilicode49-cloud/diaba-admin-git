import React from "react";
import {
  Crown,
  MapPin,
  Calendar,
  ShieldCheck,
  Clock,
  ShieldAlert,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DetailProfileHeader } from "@/components/common";
import { VendorDetail } from "./types";

interface VendorHeaderProps {
  vendorDetail: VendorDetail;
  onBack?: () => void;
}

export const VendorHeader: React.FC<VendorHeaderProps> = ({
  vendorDetail,
  onBack,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/dashboard/admin/vendor");
    }
  };

  const meta = [];
  if (vendorDetail?.vendor_name) {
    meta.push({
      icon: User,
      text: vendorDetail.vendor_name,
    });
  }
  if (vendorDetail?.city || vendorDetail?.country) {
    meta.push({
      icon: MapPin,
      text: `${vendorDetail?.city ? `${vendorDetail?.city}, ` : ""}${
        vendorDetail?.country || "N/A"
      }`,
    });
  }
  if (vendorDetail?.company_start_date) {
    meta.push({
      icon: Calendar,
      text: `Since ${new Date(vendorDetail.company_start_date).getFullYear()}`,
    });
  }

  const verifyStatus = vendorDetail?.is_verify?.toLowerCase();
  const badges: any[] = [
    {
      label: "Vendor Partner",
      color: "amber",
      icon: Crown,
    },
  ];

  if (verifyStatus === "approved" || verifyStatus === "verified") {
    badges.push({
      label: "Verified",
      color: "emerald",
      icon: ShieldCheck,
    });
  } else if (verifyStatus === "rejected") {
    badges.push({
      label: "Rejected",
      color: "rose",
      icon: ShieldAlert,
    });
  } else if (vendorDetail?.is_verify) {
    badges.push({
      label: "Pending Verification",
      color: "amber",
      icon: Clock,
    });
  }

  if (vendorDetail?.status) {
    badges.push({
      label: vendorDetail.status,
      color: vendorDetail.status.toLowerCase() === "active" ? "emerald" : "slate",
    });
  }

  const subtitle = [vendorDetail?.category_name, vendorDetail?.subcategory_name]
    .filter(Boolean)
    .join(" • ");

  return (
    <DetailProfileHeader
      backLabel="Back to Vendors"
      onBack={handleBack}
      avatar={{
        initial:
          vendorDetail?.company_name?.charAt(0) ||
          vendorDetail?.vendor_name?.charAt(0) ||
          "V",
        bgColor: "bg-slate-900",
        badgeIcon:
          verifyStatus === "approved" || verifyStatus === "verified"
            ? ShieldCheck
            : Crown,
        badgeColor:
          verifyStatus === "approved" || verifyStatus === "verified"
            ? "bg-emerald-500"
            : "bg-amber-500",
      }}
      title={vendorDetail?.company_name || "Vendor Profile"}
      subtitle={subtitle}
      badges={badges}
      meta={meta}
    />
  );
};
