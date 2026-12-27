export const audiences = {
  TEACHER: 'Professeurs',
  STUDENT: 'Élèves',
  ALL: 'Professeurs et élèves'
};
export type Audience = keyof typeof audiences;
export type Draft = { title: string; message: string; audience: Audience };
export type Announcement = Draft & {
  id: number;
  createdAt: string;
  publishedAt: string | null;
  _count: { users: number };
};
export type InboxItem = Pick<Announcement, 'title' | 'message' | 'id' | 'publishedAt'> & {
  isRead: boolean;
};
