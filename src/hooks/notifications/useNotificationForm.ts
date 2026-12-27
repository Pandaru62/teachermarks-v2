import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notifications } from '../../api/notifications';
import { useToast } from '../../contexts/ToastContext';
import type { Announcement, Draft } from '../../interfaces/notification.interface';

type Action =
  | { type: 'save'; data: Draft; id?: number }
  | { type: 'remove' | 'publish'; id: number };
export function useNotificationForm() {
  const client = useQueryClient();
  const { showToast } = useToast();
  const [editing, edit] = useState<Announcement | null>();
  const [confirm, ask] = useState<{ type: 'publish' | 'remove'; item: Announcement }>();
  const list = useQuery({ queryKey: ['admin-news'], queryFn: notifications.list });
  const change = useMutation({
    mutationFn: async (action: Action) => {
      if (action.type === 'save') await notifications.save(action.data, action.id);
      else if (action.type === 'publish') await notifications.publish(action.id);
      else await notifications.remove(action.id);
    },
    onSuccess: async (_, action) => {
      edit(undefined);
      ask(undefined);
      showToast(
        {
          save: 'Brouillon enregistré',
          publish: 'Notification publiée',
          remove: 'Notification supprimée'
        }[action.type],
        'success'
      );
      await client.invalidateQueries({ queryKey: ['admin-news'] });
    }
  });
  return { editing, edit, confirm, ask, list, change };
}
