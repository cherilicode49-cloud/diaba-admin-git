import React from "react";
import { useNavigate } from "react-router-dom";
import { VendorRegisterForm } from "../components/VendorRegisterForm";

export const VendorRegistrationPage: React.FC = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate("/login/vendor");
  };

  const handleSuccess = () => {
    navigate("/login/vendor", { replace: true });
  };

  return (
    <VendorRegisterForm
      onBack={handleBack}
      onSuccess={handleSuccess}
    />
  );
};

export default VendorRegistrationPage;
