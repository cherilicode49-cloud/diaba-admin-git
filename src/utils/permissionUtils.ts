// src/utils/permissionUtils.ts

export interface ModuleRight {
  id: number;
  module_name: string;
  view: boolean;
  create: boolean;
  update: boolean;
  delete: boolean;
}

export interface ModulePermission {
  view: boolean;
  create?: boolean;
  update?: boolean;
  delete?: boolean;
}

/**
 * Find the first module that user has view access to
 */
export const findFirstAccessibleModule = (rights: ModuleRight[]): string | null => {
  if (!rights || !Array.isArray(rights) || rights.length === 0) {
    return null;
  }

  const accessibleModule = rights.find((right) => right.view === true);
  return accessibleModule ? accessibleModule.module_name : null;
};

/**
 * Get list of accessible modules for sidebar
 */
export const getAccessibleModules = (rights: ModuleRight[]): string[] => {
  if (!rights || !Array.isArray(rights) || rights.length === 0) {
    return [];
  }

  return rights
    .filter((right) => right.view === true)
    .map((right) => right.module_name);
};

/**
 * Check if user has access to a specific module
 */
export const hasModuleAccess = (
  rights: ModuleRight[],
  moduleName: string
): boolean => {
  if (!rights || !Array.isArray(rights)) {
    return false;
  }

  const moduleRight = rights.find((right) => right.module_name === moduleName);
  return moduleRight ? moduleRight.view : false;
};

/**
 * Get permissions for a specific module
 */
export const getModulePermissions = (
  rights: ModuleRight[],
  moduleName: string
): ModulePermission | null => {
  if (!rights || !Array.isArray(rights)) {
    return null;
  }

  const moduleRight = rights.find((right) => right.module_name === moduleName);
  if (!moduleRight) {
    return null;
  }

  return {
    view: moduleRight.view,
    create: moduleRight.create,
    update: moduleRight.update,
    delete: moduleRight.delete,
  };
};
