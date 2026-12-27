import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BellIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useMutation, useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import { notifications } from '../../api/notifications';
import { useAuthStore } from '../../hooks/useAuthStore';
import { ErrorNotice, Skeleton } from './RequestState';
import './notifications.css';

export const dateLabel = (date: string) =>
  new Date(date).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
export function Message({ html }: { html: string }) {
  const safe = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p',
      'span',
      'br',
      'strong',
      'b',
      'em',
      'i',
      'u',
      's',
      'ol',
      'ul',
      'li',
      'blockquote',
      'h1',
      'h2',
      'h3',
      'code',
      'pre',
      'a'
    ],
    ALLOWED_ATTR: ['href'],
    ALLOW_DATA_ATTR: false
  });
  return <div className="news-content" dangerouslySetInnerHTML={{ __html: safe }} />;
}

export default function NotificationBell() {
  const id = useAuthStore((s) => s.user?.id);
  const modal = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<number>();
  const inbox = useQuery({
    queryKey: ['inbox', id],
    queryFn: notifications.mine,
    refetchInterval: 120000
  });
  const read = useMutation({
    mutationFn: notifications.read,
    onSuccess: async () => {
      await inbox.refetch();
    }
  });
  const unread = inbox.data?.filter((item) => !item.isRead).length ?? 0;
  return (
    <>
      <button
        className="relative shrink-0 rounded-full p-2 text-white hover:bg-white/10"
        aria-label={'Nouveautés, ' + unread + (unread === 1 ? ' non lue' : ' non lues')}
        title="Nouveautés"
        onClick={() => {
          modal.current?.showModal();
          void inbox.refetch();
        }}
      >
        <BellIcon className="h-6 w-6" />
        {unread > 0 && (
          <span className="absolute right-0 top-0 rounded-full bg-[#fac215] px-1.5 text-xs font-bold text-black">
            {unread}
          </span>
        )}
      </button>
      {createPortal(
        <dialog
          className="news-dialog"
          ref={modal}
          aria-labelledby="news-heading"
          onClose={() => {
            setActive(undefined);
            read.reset();
          }}
          onClick={(e) => {
            if (e.target === modal.current) modal.current.close();
          }}
        >
          <div className="bg-gray-50">
            <div className="sticky top-0 flex items-center justify-between bg-[#076a87] px-5 py-4 text-white">
              <h2 id="news-heading" className="text-xl font-bold">
                Nouveautés
              </h2>
              <button aria-label="Fermer" onClick={() => modal.current?.close()}>
                <XMarkIcon className="w-6" />
              </button>
            </div>
            <div className="space-y-3 p-4">
              {inbox.isLoading && <Skeleton layout="list" />}
              <ErrorNotice error={inbox.error} resource="les nouveautés" retry={inbox.refetch} />
              <ErrorNotice
                error={read.error}
                retry={() => read.mutateAsync(read.variables!).catch(() => undefined)}
              />
              {inbox.data?.length === 0 && (
                <p className="py-8 text-center">Aucune nouveauté pour le moment.</p>
              )}
              {inbox.data?.map((item) => (
                <article key={item.id} className="rounded-xl border bg-white p-4">
                  <button
                    className="block w-full text-left"
                    aria-expanded={active === item.id}
                    onClick={() => {
                      const opening = active !== item.id;
                      setActive(opening ? item.id : undefined);
                      if (opening && !item.isRead) read.mutate(item.id);
                    }}
                  >
                    <span className="flex items-center justify-between gap-2 text-xs text-gray-700">
                      {dateLabel(item.publishedAt!)}
                      {!item.isRead && (
                        <strong className="rounded-full bg-amber-100 px-2 py-1 text-black">
                          Non lu
                        </strong>
                      )}
                    </span>
                    <strong className="mt-1 block text-lg text-[#076a87]">{item.title}</strong>
                  </button>
                  {active === item.id && <Message html={item.message} />}
                </article>
              ))}
            </div>
          </div>
        </dialog>,
        document.body
      )}
    </>
  );
}
