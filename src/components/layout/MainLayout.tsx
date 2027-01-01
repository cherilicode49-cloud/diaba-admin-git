import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface AdminLayoutProps {
  activeModule: string;
  setActiveModule: (module: string) => void;
  onLogout: () => void;
  userRole?: "admin" | "subadmin";
  children: React.ReactNode;
}

export const MainLayout: React.FC<AdminLayoutProps> = ({
  activeModule,
  setActiveModule,
  onLogout,
  userRole = "admin",
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const reduce = useReducedMotion();

  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F7FC] text-gray-900">
      {/* Reusable Sidebar Component */}
      <Sidebar
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        userRole={userRole}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Reusable Topbar Component */}
        <Navbar
          activeModule={activeModule}
          onLogout={onLogout}
          userRole={userRole}
        />

        {/* Content Body */}
        <main
          className={`flex-1 custom-scrollbar ${
            activeModule === "support" || activeModule.startsWith("support/")
              ? "p-2 sm:p-3 md:p-4 overflow-hidden flex flex-col bg-[#F4F7FC]"
              : "overflow-y-auto p-6 bg-[#F4F7FC]"
          }`}
        >
          <motion.div
            key={location.pathname}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, ease: EXPO }}
            className={
              activeModule === "support" || activeModule.startsWith("support/")
                ? "flex-1 flex flex-col min-h-0"
                : undefined
            }
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export const AdminLayout = MainLayout;
export default MainLayout;
