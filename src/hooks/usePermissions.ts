import { useAuth } from '../context/AuthContext';

export function usePermissions() {
  const { isAdmin } = useAuth();
  return { canWrite: isAdmin, isAdmin };
}
