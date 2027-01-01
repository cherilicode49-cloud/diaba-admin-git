
import { useState, useEffect } from 'react';

export type TaskbarOrientation = 'horizontal' | 'vertical';

export const useLayoutPreferences = () => {
  const [taskbarOrientation, setTaskbarOrientation] = useState<TaskbarOrientation>('horizontal');

  useEffect(() => {
    // Always default to horizontal - no need to check localStorage
    setTaskbarOrientation('horizontal');
  }, []);

  // Remove toggle function since we always want horizontal
  return {
    taskbarOrientation,
  };
};
