import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Store, UserCheck } from "lucide-react";
import { RoleSelectorPill, RolePillOption } from "../components/RoleSelectorPill";
import { LoginForm } from "../components/LoginForm";
import { useLogin } from "../hooks/useLogin";

const USER_ROLES: RolePillOption[] = [
  { value: "admin", label: "Admin", icon: Shield },
  { value: "vendor", label: "Vendor", icon: Store },
  { value: "chatagent", label: "Chat Agent", icon: UserCheck },
];

export const LoginSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [userType, setUserType] = useState<string>("admin");

  const {
    loading,
    error,
    setError,
    agentID,
    isVerified,
    setIsVerified,
    handleLogin,
    handleChangePassword,
  } = useLogin();

  const handleUserTypeChange = (selectedUserType: string) => {
    setUserType(selectedUserType);
    setError("");
    setIsVerified(false);
  };

  const handleFormSubmit = async (formData: {
    email?: string;
    password?: string;
    currentPassword?: string;
    newPassword?: string;
    cnfPassword?: string;
  }) => {
    if (userType === "chatagent" && isVerified) {
      await handleChangePassword({
        agent_id: agentID,
        old_password: formData.currentPassword || "",
        new_password: formData.newPassword || "",
      });
    } else {
      await handleLogin({
        email: formData.email || "",
        password: formData.password || "",
        userType,
      });
    }
  };

  const handleNewRegistration = () => {
    navigate("/register/vendor");
  };

  const currentRoleObj = USER_ROLES.find((r) => r.value === userType);
  const currentRoleLabel = currentRoleObj ? currentRoleObj.label : "Admin";

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center bg-no-repeat relative flex flex-col justify-between overflow-x-hidden font-['Plus_Jakarta_Sans',sans-serif] select-none"
      style={{ backgroundImage: `url('/images/login.png')` }}
    >
      {/* Top Left Brand Logo */}
      <header className="p-6 sm:p-8 z-20">
        <img
          src="/lovable-uploads/a67095dd-68cd-4db7-b0d5-a6aa72976077.png"
          alt="DIABA Logo"
          className="h-9 sm:h-11 object-contain drop-shadow-xs"
        />
      </header>

      {/* Main Right-Aligned Content Area */}
      <main className="flex-1 flex items-center justify-center lg:justify-end px-6 sm:px-12 lg:pr-16 xl:pr-24 2xl:pr-32 z-10 py-4">
        <div className="w-full max-w-[390px] flex flex-col items-center">
          
          {/* Header Title */}
          <div className="text-center mb-6 w-full">
            <h1 className="text-3xl sm:text-[2.35rem] font-bold text-[#1E2B8F] tracking-tight leading-tight">
              Sign In
            </h1>
            <p className="text-base sm:text-lg font-normal text-gray-500 tracking-normal mt-1.5">
              {isVerified
                ? "to Change Password"
                : `to your ${currentRoleLabel} Panel`}
            </p>
          </div>

          {/* Sleek Segmented Role Switcher */}
          {!isVerified && (
            <div className="w-full mb-6">
              <RoleSelectorPill
                roles={USER_ROLES}
                selectedRole={userType}
                onSelectRole={handleUserTypeChange}
                disabled={loading}
              />
            </div>
          )}

          {/* Form Fields & Actions */}
          <LoginForm
            userType={userType}
            loading={loading}
            error={error}
            isVerified={isVerified}
            onSubmit={handleFormSubmit}
            onNewRegistration={handleNewRegistration}
            submitButtonColor="bg-[#1E2B8F] hover:bg-[#162172]"
          />
        </div>
      </main>

      {/* Bottom Spacer */}
      <footer className="h-6 pointer-events-none" />
    </div>
  );
};

export default LoginSelectionPage;
