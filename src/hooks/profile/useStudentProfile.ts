import { useQuery } from '@tanstack/react-query';
import api from '../../api/apiClient';
import type { TrimesterEnum } from '../../interfaces/test.interface';
import { useAuthStore } from '../useAuthStore';

type StudentProfile = {
  firstName: string;
  lastName: string;
  login: string;
  classes: string[];
  currentTrimester: TrimesterEnum | null;
};

export function useStudentProfile() {
  const user = useAuthStore(s => s.user);
  return useQuery({
    queryKey: ['student-profile', user?.id],
    enabled: user?.role === 'STUDENT',
    queryFn: async () => (await api.get<StudentProfile>('student-accounts/me')).data
  });
}
