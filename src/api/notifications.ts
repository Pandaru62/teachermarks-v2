import api from './apiClient';
import type { Announcement, Draft, InboxItem } from '../interfaces/notification.interface';

export const notifications = {
  list: async () => (await api.get<Announcement[]>('notifications')).data,
  save: async (data: Draft, id?: number) =>
    (
      await (id
        ? api.patch<Announcement>('notifications/' + id, data)
        : api.post<Announcement>('notifications', data))
    ).data,
  publish: (id: number) => api.post('notifications/' + id + '/publish'),
  remove: (id: number) => api.delete('notifications/' + id),
  mine: async () => (await api.get<InboxItem[]>('notifications/mine')).data,
  read: (id: number) => api.patch('notifications/' + id + '/read')
};
