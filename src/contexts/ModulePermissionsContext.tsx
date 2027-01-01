// src/contexts/ModulePermissionsContext.tsx

import React, { createContext, useContext, useState, useCallback } from 'react';
import { ModulePermission } from '@/utils/permissionUtils';

interface ModulePermissionsContextType {
  currentModulePermissions: ModulePermission | null;
  setCurrentModulePermissions: (permissions: ModulePermission | null) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

const ModulePermissionsContext = createContext<ModulePermissionsContextType | undefined>(
  undefined
);

export const ModulePermissionsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentModulePermissions, setCurrentModulePermissions] = useState<ModulePermission | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <ModulePermissionsContext.Provider
      value={{
        currentModulePermissions,
        setCurrentModulePermissions,
        loading,
        setLoading,
      }}
    >
      {children}
    </ModulePermissionsContext.Provider>
  );
};

export const useModulePermissions = () => {
  const context = useContext(ModulePermissionsContext);
  if (context === undefined) {
    throw new Error('useModulePermissions must be used within a ModulePermissionsProvider');
  }
  return context;
};
