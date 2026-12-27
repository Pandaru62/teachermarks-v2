import { useState } from 'react';
import { PlusIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import DOMPurify from 'dompurify';
import Wrapper from '../../components/ui/wrapper';
import { Message, dateLabel } from '../../components/ui/lastNotifAlert';
import { Skeleton, ErrorNotice } from '../../components/ui/RequestState';
import { TextEditorReact } from '../../components/wysiwyg/wysiwyg';
import { useNotificationForm } from '../../hooks/notifications/useNotificationForm';
import {
  audiences,
  type Audience,
  type Announcement,
  type Draft
} from '../../interfaces/notification.interface';

const primary = 'inline-flex items-center justify-center gap-2 bg-[#fac215] text-black';
const card = 'rounded-2xl bg-white p-4 sm:p-6 shadow-sm border border-blue-gray-50';
function Editor({
  initial,
  busy,
  cancel,
  save
}: {
  initial: Announcement | null;
  busy: boolean;
  cancel: () => void;
  save: (value: Draft) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [message, setMessage] = useState(initial?.message ?? '');
  const [audience, setAudience] = useState<Audience>(initial?.audience ?? 'TEACHER');
  const [preview, setPreview] = useState(false);
  const text = new DOMParser()
    .parseFromString(DOMPurify.sanitize(message), 'text/html')
    .body.textContent?.trim();
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-bold">
          {initial ? 'Modifier le brouillon' : 'Nouvelle notification'}
        </h2>
        <button className="text-[#076a87]" onClick={() => setPreview(!preview)}>
          {preview ? 'Rédiger' : 'Aperçu'}
        </button>
      </div>
      <div hidden={preview} className="news-editor">
        <label className="mt-4 block font-bold">
          Destinataires
          <select
            className="mt-1 block w-full rounded-lg border p-3 font-normal"
            value={audience}
            onChange={(e) => setAudience(e.target.value as Audience)}
          >
            {Object.entries(audiences).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="my-4 block font-bold">
          Titre
          <input
            className="mt-1 block w-full rounded-lg border p-3 font-normal"
            maxLength={160}
            placeholder="Ex. Les corrigés des quiz sont disponibles"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <strong>Message</strong>
        <TextEditorReact initialHtml={initial?.message} onChange={setMessage} />
      </div>
      {preview && (
        <article className="my-5 rounded-xl bg-gray-50 p-4">
          <small>{audiences[audience]}</small>
          <h3 className="text-lg font-bold text-[#076a87]">{title || 'Sans titre'}</h3>
          <Message html={message} />
        </article>
      )}
      {message.length > 30000 && (
        <p role="alert">Message trop long. Réduisez le texte ou sa mise en forme.</p>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button disabled={busy} onClick={cancel}>
          Annuler
        </button>
        <button
          className={primary}
          disabled={busy || !title.trim() || !text || message.length > 30000}
          onClick={() => save({ title: title.trim(), message, audience })}
        >
          Enregistrer le brouillon
        </button>
      </div>
    </div>
  );
}

export default function AdminAddNotifPage() {
  const { list, editing, edit, ask, confirm, change } = useNotificationForm();
  const [published, setPublished] = useState(false);
  const rows = list.data?.filter((item) => !!item.publishedAt === published);
  const busy = change.isPending;
  return (
    <Wrapper extraClass="news-admin my-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Notifications</h1>
        {editing === undefined && (
          <button
            className={primary}
            disabled={busy}
            onClick={() => {
              change.reset();
              ask(undefined);
              setPublished(false);
              edit(null);
            }}
          >
            <PlusIcon className="w-5" />
            Nouvelle notification
          </button>
        )}
      </div>
      {editing !== undefined ? (
        <Editor
          initial={editing}
          busy={busy}
          cancel={() => {
            change.reset();
            edit(undefined);
          }}
          save={(data) => change.mutate({ type: 'save', data, id: editing?.id })}
        />
      ) : (
        <>
          <div className="flex gap-2 rounded-xl bg-white p-1 shadow-sm">
            {['Brouillons', 'Publiées'].map((name, i) => (
              <button
                key={name}
                disabled={busy}
                aria-pressed={published === !!i}
                className={'flex-1 ' + (published === !!i ? 'bg-[#076a87] text-white' : '')}
                onClick={() => {
                  setPublished(!!i);
                  ask(undefined);
                  change.reset();
                }}
              >
                {name}
              </button>
            ))}
          </div>
          {list.isLoading && <Skeleton layout="list" />}
          <ErrorNotice error={list.error} resource="les notifications" retry={list.refetch} />
          {rows?.length === 0 && (
            <p className={card}>
              {published
                ? 'Aucune notification publiée.'
                : 'Aucun brouillon. Créez une notification pour annoncer une nouveauté.'}
            </p>
          )}
          {rows?.map((item) => (
            <article className={card} key={item.id}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <strong className="rounded-full bg-teal-50 px-3 py-1 text-teal-900">
                  {audiences[item.audience]}
                </strong>
                <span>{dateLabel(item.publishedAt ?? item.createdAt)}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold">{item.title}</h2>
              <Message html={item.message} />
              <div className="mt-5 flex flex-wrap items-center justify-end gap-1 border-t pt-3">
                <button
                  className="mr-auto text-red-800"
                  disabled={busy}
                  onClick={() => {
                    change.reset();
                    ask({ type: 'remove', item });
                  }}
                >
                  Supprimer
                </button>
                {published ? (
                  <span>
                    {item._count.users} destinataire{item._count.users > 1 ? 's' : ''}
                  </span>
                ) : (
                  <>
                    <button
                      disabled={busy}
                      onClick={() => {
                        change.reset();
                        ask(undefined);
                        edit(item);
                        window.scrollTo(0, 0);
                      }}
                    >
                      Modifier
                    </button>
                    <button
                      disabled={busy}
                      className={primary}
                      onClick={() => {
                        change.reset();
                        ask({ type: 'publish', item });
                      }}
                    >
                      <PaperAirplaneIcon className="w-4" />
                      Publier
                    </button>
                  </>
                )}
              </div>
              {confirm?.item.id === item.id && (
                <div className="mt-3 rounded-xl bg-amber-50 p-3">
                  <p>
                    {confirm.type === 'publish'
                      ? 'Publier maintenant pour le public « ' +
                        audiences[item.audience] +
                        ' » ? Seuls les comptes existants recevront ce message.'
                      : published
                        ? 'Retirer cette notification chez tous les destinataires ?'
                        : 'Supprimer définitivement ce brouillon ?'}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-end">
                    <button disabled={busy} onClick={() => ask(undefined)}>
                      Annuler
                    </button>
                    <button
                      disabled={busy}
                      className={primary}
                      onClick={() => change.mutate({ type: confirm.type, id: item.id })}
                    >
                      {confirm.type === 'publish'
                        ? 'Confirmer la publication'
                        : 'Confirmer la suppression'}
                    </button>
                  </div>
                  <ErrorNotice error={change.error} />
                </div>
              )}
            </article>
          ))}
        </>
      )}
      {editing !== undefined && <ErrorNotice error={change.error} />}
    </Wrapper>
  );
}
