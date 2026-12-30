import { useQuery } from '@tanstack/react-query';
import api from '../../api/apiClient';
import type { TrimesterEnum } from '../../interfaces/test.interface';
import { useAuthStore } from '../useAuthStore';

export const trimesterKey = (id?: number) => ['current-trimester', id] as const;

export function useCurrentTrimester() {
  const user = useAuthStore(s => s.user);
  const { data, isLoading } = useQuery({
    queryKey: trimesterKey(user?.id),
    enabled: !!user?.id,
    retry: false,
    refetchOnMount: 'always',
    queryFn: async () => {
      const response = await api.get<{ currentTrimester: TrimesterEnum | null }>('user/current-trimester');
      return response.data.currentTrimester;
    }
  });
  // An explicit null means no common trimester. Only fall back to the session if offline.
  return { currentTrimester: data === undefined ? user?.current_trimester : data, isLoading };
}
