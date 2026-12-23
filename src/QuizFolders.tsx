import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  ArchiveBoxIcon,
  ArchiveBoxArrowDownIcon,
  ArrowUturnLeftIcon,
  FolderPlusIcon,
  PencilSquareIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';
import { FolderIcon } from '@heroicons/react/24/solid';
import api from './api/apiClient';

export type Folder = { id: number; name: string; isArchived: boolean };
type Props = { folder?: Folder; reload: () => Promise<void> };

export function FolderActions({ folder, reload }: Props) {
  const [mode, setMode] = useState<'name' | 'archive'>();
  const [name, setName] = useState('');
  const update = useMutation({
    mutationFn: () =>
      api.post(
        folder ? 'quizzes/folders/' + folder.id : 'quizzes/folders',
        mode === 'archive' ? { isArchived: !folder?.isArchived } : { name: name.trim() }
      ),
    onSuccess: async () => {
      await reload();
      setMode(undefined);
    }
  });
  const archiveLabel = folder?.isArchived ? 'Restaurer' : 'Archiver';
  const Archive = folder?.isArchived ? ArrowUturnLeftIcon : ArchiveBoxArrowDownIcon;
  if (!mode)
    return (
      <div className="folder-tools">
        <button
          className={folder ? '' : 'primary'}
          onClick={() => {
            update.reset();
            setName(folder?.name ?? '');
            setMode('name');
          }}
        >
          {folder ? (
            <>
              <PencilSquareIcon />
              Modifier
            </>
          ) : (
            <>
              <FolderPlusIcon />
              Ajouter un dossier
            </>
          )}
        </button>
        {folder && (
          <button
            onClick={() => {
              update.reset();
              setMode('archive');
            }}
          >
            <Archive />
            {archiveLabel}
          </button>
        )}
      </div>
    );
  return (
    <form
      className="folder-edit"
      onSubmit={(e) => {
        e.preventDefault();
        update.mutate();
      }}
    >
      {mode === 'name' ? (
        <label>
          {folder ? 'Renommer le dossier' : 'Nouveau dossier'}
          <input
            autoFocus
            required
            maxLength={191}
            placeholder="Nom du dossier"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      ) : (
        <p>
          {folder?.isArchived
            ? 'Restaurer ce dossier dans la liste principale ?'
            : 'Archiver ce dossier ? Ses QCM resteront dans le dossier. Les QCM en ligne resteront accessibles aux élèves.'}
        </p>
      )}
      {update.isError && (
        <p role="alert">
          {mode === 'name'
            ? 'Vérifiez que ce nom est disponible, y compris dans les archives.'
            : 'Impossible de modifier ce dossier. Réessayez.'}
        </p>
      )}
      <div className="folder-tools">
        <button type="button" disabled={update.isPending} onClick={() => setMode(undefined)}>
          Annuler
        </button>
        <button
          className="primary"
          disabled={update.isPending || (mode === 'name' && !name.trim())}
        >
          {mode === 'archive' ? archiveLabel : folder ? 'Enregistrer' : 'Créer le dossier'}
        </button>
      </div>
    </form>
  );
}

export function FolderTile({
  folder,
  count,
  online,
  open,
  reload
}: Required<Props> & { count: number; online: number; open: () => void }) {
  const Icon = folder.isArchived ? ArchiveBoxIcon : FolderIcon;
  return (
    <section className="compact folder-tile">
      <button className="folder-open" onClick={open}>
        <Icon />
        <span>
          <strong>{folder.name}</strong>
          <small>
            {count} QCM · {online} en ligne
          </small>
        </span>
        <ChevronRightIcon />
      </button>
      <FolderActions folder={folder} reload={reload} />
    </section>
  );
}
