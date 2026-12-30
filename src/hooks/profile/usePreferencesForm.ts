import { useQueryClient } from '@tanstack/react-query';
import { trimesterKey, useCurrentTrimester } from './useCurrentTrimester';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAuthStore } from '../useAuthStore';
import { TrimesterEnum } from '../../interfaces/test.interface';
import { editPreferences } from '../../api/profile';
import { useToast } from '../../contexts/ToastContext';


export const usePreferencesForm = () => {
  const { user, setUser } = useAuthStore();
  const { showToast } = useToast();
  
  const { currentTrimester } = useCurrentTrimester();
  const client = useQueryClient();
  const initialValues = {
    current_trimester: currentTrimester ?? TrimesterEnum.TR1
  }

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    validationSchema: Yup.object({
      current_trimester: Yup.mixed().oneOf(Object.values(TrimesterEnum))
    }),
    onSubmit: async ({ current_trimester }) => {
      if (!user?.id) return;
      try {
        const saved = await editPreferences(user.id, current_trimester);
        client.setQueryData(trimesterKey(user.id), saved);
        setUser({ ...user, current_trimester: saved });
        showToast('Trimestre enregistré.', 'success');
      } catch {
        showToast('Impossible de modifier le trimestre. Réessayez dans un instant.', 'error');
      }
    }
  });

  return { formik };
};
