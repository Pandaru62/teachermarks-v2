import { useState } from 'react';
import { ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { apiMessage } from '../../utils/getApiErrorMessage';

type Layout = 'cards' | 'form' | 'list' | 'results' | 'inline';

export function Skeleton({ layout = 'cards' }: { layout?: Layout }) {
  const cards = layout === 'cards' || layout === 'results';
  return (
    <div role="status" className="mx-auto my-4 w-full max-w-4xl">
      <span className="sr-only">Récupération des données…</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse space-y-4">
        {layout !== 'inline' && <div className="h-7 w-2/5 rounded-lg bg-[#d2e3ea]" />}
        <div className={cards ? 'grid gap-4 sm:grid-cols-2' : 'space-y-3 rounded-2xl bg-white p-4'}>
          {Array.from(
            { length: layout === 'results' ? 2 : layout === 'inline' ? 2 : 4 },
            (_, i) => (
              <div
                key={i}
                className={
                  cards
                    ? 'space-y-4 rounded-2xl border border-blue-gray-50 bg-white p-5'
                    : 'space-y-2'
                }
              >
                {cards && <div className="h-9 w-9 rounded-xl bg-[#d6ebe9]" />}
                <div className="h-3 w-1/3 rounded-full bg-[#d2e3ea]" />
                {layout === 'results' ? (
                  Array.from({ length: 5 }, (_, j) => (
                    <div key={j} className="h-5 rounded-lg bg-blue-gray-50" />
                  ))
                ) : (
                  <div
                    className={
                      layout === 'form'
                        ? 'h-11 rounded-lg bg-blue-gray-50'
                        : 'h-3 w-4/5 rounded-full bg-blue-gray-50'
                    }
                  />
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export function ErrorNotice({
  error,
  resource,
  retry
}: {
  error: unknown;
  resource?: string;
  retry?: () => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);
  if (!error) return null;
  return (
    <div
      role="alert"
      className="mx-auto my-4 flex w-full max-w-4xl flex-wrap items-center gap-3 rounded-xl border border-red-100 bg-white p-4 text-left text-sm text-red-900"
    >
      <ExclamationTriangleIcon className="w-6 shrink-0" aria-hidden="true" />
      <div className="min-w-[10rem] flex-1">
        {resource && <strong className="block">Impossible de charger {resource}.</strong>}
        {apiMessage(error)}
      </div>
      {retry && (
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg !bg-[#fac215] px-4 py-2 font-bold !text-black"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await retry();
            } finally {
              setBusy(false);
            }
          }}
        >
          <ArrowPathIcon
            className={'w-4 ' + (busy ? 'motion-safe:animate-spin' : '')}
            aria-hidden="true"
          />
          {busy ? 'Nouvel essai…' : 'Réessayer'}
        </button>
      )}
    </div>
  );
}
