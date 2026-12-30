import ProfileLayout, { profileButton } from './pages/profile/ProfileLayout';
import { useStudentProfile } from './hooks/profile/useStudentProfile';
import { Skeleton, ErrorNotice } from './components/ui/RequestState';
import { FolderIcon } from '@heroicons/react/24/solid';
import { ChevronRightIcon } from '@heroicons/react/24/outline';
import { FolderActions, FolderTile, type Folder } from './QuizFolders';
import {
  ArrowLeftIcon,
  LockClosedIcon,
  LockOpenIcon,
  PencilSquareIcon,
  PlusIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/outline';
import { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from './api/apiClient';
import { useAuthStore } from './hooks/useAuthStore';

import './Quiz.css';

type Named = { id: number; name: string };
type Student = { id: number; firstName: string; lastName: string; userId: number | null };
type Question = {
  kind: 'choice' | 'boolean' | 'text';
  prompt: string;
  points: number;
  options: string[];
  correct: string[];
};
type Draft = {
  description?: string | null;
  id?: number;
  title: string;
  questions: Question[];
  published: boolean;
  showScore: boolean;
  immediate: boolean;
  singleAttempt: boolean;
  allowReview: boolean;
  classIds: number[];
  folderId: number | null;
};
type Result = {
  id: number;
  student: Student;
  score: string;
  total: string;
  durationMs: number;
  finishedAt: string;
};
type Library = {
  classes: Named[];
  folders: Folder[];
  quizzes: (Draft & { attempts: Result[]; completion: { completed: number; total: number } })[];
};
const question = (kind: Question['kind'] = 'choice'): Question => ({
  kind,
  prompt: '',
  points: 1,
  options: kind === 'boolean' ? ['Vrai', 'Faux'] : kind === 'choice' ? ['', ''] : [],
  correct: []
});
const toggle = <T,>(list: T[], v: T) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
const duration = (ms: number) =>
  Math.floor(ms / 60000) + ' min ' + String(Math.floor(ms / 1000) % 60).padStart(2, '0') + ' s';
const fullName = (s: Student) => s.firstName + ' ' + s.lastName;

function Editor({
  initial,
  library,
  close
}: {
  initial: Draft;
  library: Library;
  close: () => void;
}) {
  const [draft, set] = useState<Draft>(initial);
  const patch = (change: Partial<Draft>) => set({ ...draft, ...change });
  const { questions, classIds } = draft;
  const save = useMutation({ mutationFn: () => api.post('quizzes', draft), onSuccess: close });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <div className="line">
        <h1>{draft.id ? 'Modifier le QCM' : 'Nouveau QCM'}</h1>
        <button type="button" onClick={close}>
          Annuler
        </button>
      </div>
      <section>
        <label>
          Titre
          <input
            required
            maxLength={191}
            value={draft.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </label>
        <label>
          Description (facultative)
          <textarea
            rows={3}
            value={draft.description ?? ''}
            onChange={(e) => patch({ description: e.target.value })}
            placeholder="Consignes, objectifs ou conseils pour les élèves"
          />
        </label>
        <label>
          Dossier
          <select
            value={draft.folderId ?? ''}
            onChange={(e) => patch({ folderId: Number(e.target.value) || null })}
          >
            <option value="">Sans dossier</option>
            {library.folders
              .filter((f) => !f.isArchived || f.id === initial.folderId)
              .map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                  {f.isArchived ? ' (archivé)' : ''}
                </option>
              ))}
          </select>
        </label>
      </section>
      <section className="settings">
        {' '}
        <h2>Diffusion et correction</h2>
        {(
          [
            ['showScore', 'Afficher la note finale'],
            ['singleAttempt', 'Accès unique (une seule tentative terminée)'],
            ['allowReview', 'Donner accès au corrigé après la remise'],
            ['immediate', 'Corriger après chaque réponse'],
            ['published', 'Mettre en ligne dès l’enregistrement']
          ] as const
        ).map(([field, text]) => (
          <label key={field}>
            <input
              type="checkbox"
              checked={draft[field]}
              onChange={() => patch({ [field]: !draft[field] })}
            />
            {text}
          </label>
        ))}
        <h3>Classes autorisées</h3>
        {library.classes.map((c) => (
          <label key={c.id}>
            <input
              type="checkbox"
              checked={classIds.includes(c.id)}
              onChange={() => patch({ classIds: toggle(classIds, c.id) })}
            />
            {c.name}
          </label>
        ))}
        {!classIds.length && <p>Sans classe sélectionnée, aucun élève ne verra ce QCM.</p>}
      </section>
      {questions.map((q, i) => {
        const change = (changes: Partial<Question>) =>
          patch({ questions: questions.map((v, j) => (i === j ? { ...v, ...changes } : v)) });
        return (
          <section key={i}>
            <div className="line">
              <h2>Question {i + 1}</h2>
              {questions.length > 1 && (
                <button
                  type="button"
                  onClick={() => patch({ questions: questions.filter((_, j) => i !== j) })}
                >
                  Supprimer
                </button>
              )}
            </div>
            <textarea
              aria-label="Énoncé"
              required
              placeholder="Énoncé de la question"
              value={q.prompt}
              onChange={(e) => change({ prompt: e.target.value })}
            />
            <div className="line">
              <select
                aria-label="Type de question"
                value={q.kind}
                onChange={(e) =>
                  change({
                    ...question(e.target.value as Question['kind']),
                    prompt: q.prompt,
                    points: q.points
                  })
                }
              >
                <option value="choice">Choix multiple</option>
                <option value="boolean">Vrai / Faux</option>
                <option value="text">Réponse courte</option>
              </select>
              <label>
                Points{' '}
                <input
                  required
                  type="number"
                  min=".01"
                  step=".01"
                  value={q.points || ''}
                  onChange={(e) => change({ points: Number(e.target.value) })}
                />
              </label>
            </div>
            {q.kind === 'text' ? (
              <label>
                Réponse attendue (majuscules ignorées)
                <input
                  required
                  value={q.correct[0] ?? ''}
                  onChange={(e) => change({ correct: [e.target.value] })}
                />
              </label>
            ) : (
              <>
                <p>
                  Cochez {q.kind === 'boolean' ? 'la bonne réponse' : 'la ou les bonnes réponses'}.
                </p>
                {q.options.map((v, j) => (
                  <div className="line" key={j}>
                    <input
                      aria-label={'Bonne réponse ' + (j + 1)}
                      type={q.kind === 'boolean' ? 'radio' : 'checkbox'}
                      name={'correct' + i}
                      disabled={!v.trim()}
                      checked={q.correct.includes(v)}
                      onChange={() =>
                        change({ correct: q.kind === 'boolean' ? [v] : toggle(q.correct, v) })
                      }
                    />
                    {q.kind === 'boolean' ? (
                      <span>{v}</span>
                    ) : (
                      <>
                        <input
                          required
                          aria-label={'Réponse ' + (j + 1)}
                          placeholder={'Réponse ' + (j + 1)}
                          value={v}
                          onChange={(e) =>
                            change({
                              options: q.options.map((o, k) => (k === j ? e.target.value : o)),
                              correct: q.correct.flatMap((c) =>
                                c !== v ? [c] : e.target.value.trim() ? [e.target.value] : []
                              )
                            })
                          }
                        />
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            aria-label="Retirer ce choix"
                            onClick={() =>
                              change({
                                options: q.options.filter((_, k) => j !== k),
                                correct: q.correct.filter((c) => c !== v)
                              })
                            }
                          >
                            ×
                          </button>
                        )}
                      </>
                    )}
                  </div>
                ))}
                {q.kind === 'choice' && (
                  <button type="button" onClick={() => change({ options: [...q.options, ''] })}>
                    + Ajouter un choix
                  </button>
                )}
              </>
            )}
          </section>
        );
      })}
      <button type="button" onClick={() => patch({ questions: [...questions, question()] })}>
        + Ajouter une question
      </button>
      <section>
        <ErrorNotice error={save.error} />
        <div className="line">
          <strong>
            Total de {Number(questions.reduce((n, q) => n + q.points, 0).toFixed(2))} pts
          </strong>
          <button className="primary" disabled={save.isPending}>
            Enregistrer
          </button>
        </div>
      </section>
    </form>
  );
}

function QuickAccess({
  q,
  groups,
  reload
}: {
  q: Draft;
  groups: Named[];
  reload: () => Promise<void>;
}) {
  const access = useMutation({
    mutationFn: (classId: number) =>
      api.post('quizzes/' + q.id + '/access', { classId, enabled: !q.classIds.includes(classId) }),
    onSuccess: reload
  });
  return (
    <div>
      <h3>Accès des classes</h3>
      <div className="chips">
        {groups.map((c) => (
          <button
            type="button"
            key={c.id}
            aria-pressed={q.classIds.includes(c.id)}
            disabled={access.isPending}
            onClick={() => access.mutate(c.id)}
          >
            {q.classIds.includes(c.id) ? '✓ ' : '+ '}
            {c.name}
          </button>
        ))}
      </div>
      <small>
        {q.published
          ? 'Cliquez sur une classe pour ouvrir ou retirer son accès.'
          : 'Les classes sélectionnées auront accès au QCM dès sa publication.'}
      </small>
      <ErrorNotice error={access.error} />
    </div>
  );
}

export function TeacherQuizzes() {
  const user = useAuthStore((s) => s.user);
  const [params, setParams] = useSearchParams();
  const folderId = Number(params.get('dossier'));
  const archives = params.get('archives') === '1';
  const status = params.get('etat') ?? 'tous';
  const changeView = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
    window.scrollTo(0, 0);
  };
  const [draft, edit] = useState<Draft>();
  const { data, error, refetch } = useQuery({
    queryKey: ['quizzes', user?.id],
    queryFn: async () => (await api.get<Library>('quizzes')).data
  });
  const reload = async () => {
    await refetch();
  };
  const publication = useMutation({
    mutationFn: (q: Draft) =>
      api.post('quizzes/' + q.id + '/publication', { published: !q.published }),
    onSuccess: reload
  });

  if (!data)
    return (
      <main className="quiz">
        {error ? <ErrorNotice error={error} retry={refetch} resource="les QCM" /> : <Skeleton />}
      </main>
    );
  const folder = data.folders.find((f) => f.id === folderId);
  const matches = (q: Draft) =>
    status === 'en-ligne' ? q.published : status === 'hors-ligne' ? !q.published : true;
  const groups = new Map<number | null, Library['quizzes']>();
  for (const q of data.quizzes) {
    if (!matches(q)) continue;
    const list = groups.get(q.folderId) ?? [];
    list.push(q);
    groups.set(q.folderId, list);
  }
  const folders = data.folders.filter(
    (f) => f.isArchived === archives && (status === 'tous' || groups.has(f.id))
  );
  const archivedCount = data.folders.filter((f) => f.isArchived).length;
  const quizzes = !folder && archives ? [] : (groups.get(folder?.id ?? null) ?? []);
  const add = () =>
    edit({
      title: '',
      folderId: folder?.id ?? null,
      classIds: [],
      published: false,
      singleAttempt: true,
      allowReview: false,
      immediate: false,
      showScore: true,
      questions: [question()]
    });
  if (draft)
    return (
      <main className="quiz">
        <Editor
          library={data}
          initial={draft}
          close={() => {
            edit(undefined);
            void reload();
            window.scrollTo(0, 0);
          }}
        />
      </main>
    );
  return (
    <main className="quiz teacher-library">
      {folder ? (
        <button
          className="back-link"
          onClick={() => changeView({ dossier: '', archives: folder.isArchived ? '1' : '' })}
        >
          <ArrowLeftIcon />
          Retour aux dossiers
        </button>
      ) : archives ? (
        <button className="back-link" onClick={() => changeView({ archives: '' })}>
          <ArrowLeftIcon />
          Retour aux dossiers
        </button>
      ) : (
        <Link to="/">← Accueil</Link>
      )}
      <div className="line">
        <h1>{folder?.name ?? (archives ? 'Dossiers archivés' : 'Mes QCM')}</h1>
        {!archives && !folder?.isArchived && (
          <button className="primary" onClick={add}>
            <PlusIcon />
            Nouveau QCM
          </button>
        )}
      </div>
      {folder && !folder.isArchived && (
        <FolderAccess key={folder.id} id={folder.id} library={data} reload={reload} />
      )}
      <div className="library-filter" role="group" aria-label="État de publication">
        {Object.entries({ tous: 'Tous', 'en-ligne': 'En ligne', 'hors-ligne': 'Hors ligne' }).map(
          ([key, text]) => (
            <button
              key={key}
              aria-pressed={status === key}
              onClick={() => changeView({ etat: key === 'tous' ? '' : key })}
            >
              {text}
            </button>
          )
        )}
      </div>
      {!folder && (
        <>
          {!archives && (
            <div className="line">
              <h2>Dossiers</h2>
              <button className="back-link" onClick={() => changeView({ archives: '1' })}>
                <ArchiveBoxIcon />
                Archives ({archivedCount})
              </button>
            </div>
          )}
          {!archives && (
            <FolderActions
              reload={async () => {
                await reload();
                if (status !== 'tous') changeView({ etat: '' });
              }}
            />
          )}
          <div className="folder-grid">
            {folders.map((f) => {
              const items = groups.get(f.id) ?? [];
              return (
                <FolderTile
                  key={f.id}
                  folder={f}
                  reload={reload}
                  count={items.length}
                  online={items.filter((q) => q.published).length}
                  open={() => changeView({ dossier: String(f.id) })}
                />
              );
            })}
          </div>
          {!folders.length && (
            <p className="my-4">
              {status !== 'tous'
                ? 'Aucun dossier ne correspond au filtre.'
                : archives
                  ? 'Aucun dossier archivé.'
                  : 'Aucun dossier pour le moment.'}
            </p>
          )}
          {!!quizzes.length && <h2 className="mt-6">QCM non classés</h2>}
        </>
      )}
      {folder && !quizzes.length && (
        <section>
          {status === 'tous' ? 'Ce dossier est vide.' : 'Aucun QCM ne correspond au filtre.'}
        </section>
      )}
      <ErrorNotice error={publication.error} />
      {quizzes.map(({ attempts, completion, ...q }) => (
        <section className="compact quiz-item" key={q.id}>
          <div className="line">
            <div>
              <h2>{q.title}</h2>
              <small>
                {q.classIds.length} classe{q.classIds.length !== 1 ? 's' : ''} ·{' '}
                {q.questions.length} question{q.questions.length !== 1 ? 's' : ''}
              </small>
            </div>
            <span className={q.published ? 'badge live' : 'badge'}>
              {q.published ? '● EN LIGNE' : 'HORS LIGNE'}
            </span>
          </div>
          <div className="quiz-controls">
            <div className="quiz-completion">
              <div className="line">
                <small>Terminé</small>
                <strong>
                  {completion.total
                    ? completion.completed +
                      ' / ' +
                      completion.total +
                      ' ' +
                      (completion.total === 1 ? 'élève' : 'élèves')
                    : 'Aucun élève'}
                </strong>
              </div>
              <progress
                aria-label={'Élèves ayant terminé ' + q.title}
                max={completion.total || 1}
                value={completion.completed}
              />
            </div>
            <div className="actions">
              <button
                className="primary"
                disabled={publication.isPending}
                onClick={() => publication.mutate(q)}
              >
                {q.published ? (
                  <>
                    <LockClosedIcon />
                    Verrouiller
                  </>
                ) : (
                  <>
                    <LockOpenIcon />
                    Mettre en ligne
                  </>
                )}
              </button>
              <button
                className="primary"
                onClick={() => {
                  edit(q);
                  window.scrollTo(0, 0);
                }}
              >
                <PencilSquareIcon />
                Modifier
              </button>
            </div>
          </div>
          <details>
            <summary>Paramètres, accès et résultats ({attempts.length})</summary>
            <div className="chips">
              <span>{q.questions.length} question(s)</span>
              <span>{q.singleAttempt ? 'Accès unique' : 'Tentatives libres'}</span>
              <span>{q.allowReview ? 'Corrigé disponible' : 'Sans corrigé final'}</span>
              <span>{q.immediate ? 'Correction immédiate' : 'Sans correction immédiate'}</span>
              <span>{q.showScore ? 'Note visible' : 'Note masquée'}</span>
            </div>
            <QuickAccess q={q} groups={data.classes} reload={reload} />
            <details>
              <summary>Résultats ({attempts.length})</summary>
              {attempts.map((a) => (
                <div className="line" key={a.id}>
                  <span>
                    {fullName(a.student)} · {new Date(a.finishedAt).toLocaleString('fr-FR')}
                  </span>
                  <strong>
                    {a.score} / {a.total}
                  </strong>
                  {duration(a.durationMs)}
                </div>
              ))}
            </details>
          </details>
        </section>
      ))}
    </main>
  );
}
type Available = Pick<
  Draft,
  'title' | 'description' | 'immediate' | 'showScore' | 'allowReview' | 'singleAttempt'
> & {
  completed: boolean;
  locked: boolean;
  progress: { position: number; durationMs: number } | null;
  score?: number;
  total?: number;
  id: number;
  folder: Named | null;
  finishedAt: string | null;
};
type Session = {
  position: number;
  durationMs: number;
  id: number;
  title: string;
  questions: Omit<Question, 'correct'>[];
};
type Feedback = {
  done: boolean;
  durationMs: number | null;
  correct?: boolean;
  expected?: string[];
  score?: number;
  total?: number;
};

function AnswerStatus({
  correct,
  answer,
  expected = []
}: {
  correct: boolean;
  answer: string[];
  expected?: string[];
}) {
  const partial = !correct && answer.some((value) => expected.includes(value));
  return (
    <span className={'badge ' + (correct ? 'live' : partial ? 'partial' : 'incorrect')}>
      {correct ? 'Bonne réponse' : partial ? 'Réponse partielle' : 'Réponse incorrecte'}
    </span>
  );
}

function Attempt({ session, finish }: { session: Session; finish: () => void }) {
  const [position, next] = useState(session.position);
  const key = 'quiz-draft-' + session.id + '-' + position;
  const clockUrl = 'quizzes/attempts/' + session.id + '/clock';
  const [answer, set] = useState<string[]>(() => JSON.parse(sessionStorage.getItem(key) ?? '[]'));
  useEffect(() => {
    if (answer.length) sessionStorage.setItem(key, JSON.stringify(answer));
    else sessionStorage.removeItem(key);
  }, [key, answer]);
  const pause = useMutation({
    mutationFn: () => api.post(clockUrl, { pause: true }),
    onSuccess: finish
  });
  const [started] = useState(Date.now);
  const [elapsed, tick] = useState(session.durationMs);
  const q = session.questions[position];
  const advance = () => {
    next(position + 1);
    set([]);
    submit.reset();
  };
  const submit = useMutation({
    mutationFn: async () =>
      (await api.post<Feedback>('quizzes/attempts/' + session.id, { position, answer })).data,
    onSuccess: (result) => {
      sessionStorage.removeItem(key);
      if (!result.done && result.correct === undefined) advance();
    }
  });
  const result = submit.data;
  const feedback = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [position, session.id]);
  useLayoutEffect(() => {
    if (result) feedback.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [result]);
  // Différer la pause pour ignorer le remontage immédiat de React StrictMode.
  const leaving = useRef<number>();
  useEffect(() => {
    window.clearTimeout(leaving.current);
    if (result?.done) return;
    const token = useAuthStore.getState().accessToken;
    return () => {
      leaving.current = window.setTimeout(() => {
        void fetch(api.getUri({ url: clockUrl }), {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ pause: true })
        }).catch(() => {});
      }, 0);
    };
  }, [clockUrl, result?.done]);
  useEffect(() => {
    if (result?.done) return;
    const timer = setInterval(() => tick(session.durationMs + Date.now() - started), 1000);
    const beat = setInterval(() => {
      void api
        .post(clockUrl, { pause: false })
        .then((r) => {
          if (r.data.paused) finish();
        })
        .catch(() => {});
    }, 10000);
    const hide = () => {
      if (!document.hidden) return;
      const token = useAuthStore.getState().accessToken;
      void fetch(api.getUri({ url: clockUrl }), {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ pause: true })
      }).catch(() => {});
      finish();
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(timer);
      clearInterval(beat);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [started, result?.done, session.durationMs, clockUrl, finish]);
  return (
    <>
      <h1>{session.title}</h1>
      <div className="line">
        <strong>
          Question {position + 1} sur {session.questions.length}
        </strong>
        <span>{duration(result?.done ? (result.durationMs ?? elapsed) : elapsed)}</span>
        {!result?.done && (
          <button disabled={pause.isPending || submit.isPending} onClick={() => pause.mutate()}>
            Pause et retour
          </button>
        )}
        <ErrorNotice error={pause.error} />
      </div>
      <progress value={position + (result ? 1 : 0)} max={session.questions.length} />
      <section>
        <small>{q.points} pt(s)</small>
        <h2 className="whitespace-pre-wrap">{q.prompt}</h2>
        <fieldset
          disabled={pause.isPending || submit.isPending || !!result}
          className="grid min-w-0 grid-cols-1 gap-3"
        >
          {q.kind === 'text' ? (
            <input
              aria-label="Votre réponse"
              placeholder="Votre réponse"
              value={answer[0] ?? ''}
              onChange={(e) => set([e.target.value])}
            />
          ) : (
            <>
              {q.kind === 'choice' && <p>Une ou plusieurs réponses possibles.</p>}
              {q.options.map((v) => (
                <label key={v} className="option">
                  <input
                    name="answer"
                    type={q.kind === 'boolean' ? 'radio' : 'checkbox'}
                    checked={answer.includes(v)}
                    onChange={() => set(q.kind === 'boolean' ? [v] : toggle(answer, v))}
                  />
                  <span>{v}</span>
                </label>
              ))}
            </>
          )}
        </fieldset>
        <ErrorNotice error={submit.error} />
        {!result && (
          <button
            className="primary"
            disabled={pause.isPending || !answer[0]?.trim() || submit.isPending}
            onClick={() => submit.mutate()}
          >
            Valider ma réponse
          </button>
        )}
        {result && (
          <div ref={feedback} className="quiz-feedback" role="status">
            {result.correct !== undefined && (
              <>
                <AnswerStatus correct={result.correct} answer={answer} expected={result.expected} />
                {!result.correct && <p>Réponse attendue — {result.expected?.join(' · ')}</p>}
              </>
            )}
            {result.done ? (
              <>
                <h2>QCM terminé</h2>
                {result.score !== undefined && (
                  <strong>
                    Votre note — {result.score} / {result.total}
                  </strong>
                )}
                <p>Vos réponses ont été enregistrées.</p>
                <button onClick={finish}>Retour aux QCM</button>
              </>
            ) : (
              <button className="primary" onClick={advance}>
                Question suivante
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}

type Review = {
  title: string;
  questions: { prompt: string; answer: string[]; expected: string[]; correct: boolean }[];
};
function Correction({
  value,
  close,
  history = false
}: {
  value: Review;
  close: () => void;
  history?: boolean;
}) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return (
    <>
      <button onClick={close}>← Retour aux {history ? 'résultats' : 'quiz'}</button>
      <h1>Corrigé · {value.title}</h1>
      {!history && <p>Dernière tentative terminée</p>}
      {value.questions.map((q, i) => (
        <section key={i}>
          <div>
            <AnswerStatus {...q} />
          </div>
          <h2>
            {i + 1}. {q.prompt}
          </h2>
          <h3>Votre réponse</h3>
          <p>{q.answer.join(' · ')}</p>
          <h3>Réponse attendue</h3>
          <p>{q.expected.join(' · ')}</p>
        </section>
      ))}
    </>
  );
}
function StudentPassword({ close }: { close: (saved: boolean) => void }) {
  const { user, setUser } = useAuthStore();
  const [current, old] = useState(''),
    [password, change] = useState(''),
    [confirmation, confirm] = useState('');
  const save = useMutation({
    mutationFn: () => api.post('student-accounts/password', { current, password }),
    onSuccess: () => {
      if (user) setUser({ ...user, is_first_visit: false });
      close(true);
    }
  });
  return (
    <section>
      <h2>Personnaliser mon mot de passe</h2>
      {user?.is_first_visit && (
        <p>
          Bienvenue ! Si ton mot de passe reprend ton nom, change-le maintenant pour protéger tes
          réponses.
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (password === confirmation) save.mutate();
        }}
      >
        <label>
          Mot de passe actuel
          <input
            type="password"
            autoComplete="current-password"
            required
            value={current}
            onChange={(e) => old(e.target.value)}
          />
        </label>
        <label>
          Nouveau mot de passe (8 caractères minimum)
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <label>
          Confirmer le mot de passe
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(e) => confirm(e.target.value)}
          />
        </label>
        {confirmation && password !== confirmation && (
          <p role="alert">Les mots de passe diffèrent.</p>
        )}
        <ErrorNotice error={save.error} />
        <div className="line">
          <button type="button" disabled={save.isPending} onClick={() => close(false)}>
            {user?.is_first_visit ? 'Plus tard' : 'Annuler'}
          </button>
          <button className="primary" disabled={save.isPending || password !== confirmation}>
            Enregistrer
          </button>
        </div>
      </form>
    </section>
  );
}

function Briefing({
  q,
  back,
  begin,
  busy,
  error
}: {
  q: Available;
  back: () => void;
  begin: () => void;
  busy: boolean;
  error: unknown;
}) {
  return (
    <section>
      <small>{q.folder?.name ?? 'Sans thème'}</small>
      <h1>{q.title}</h1>
      {q.description && <p className="whitespace-pre-wrap">{q.description}</p>}
      <ul className="instructions">
        <li>
          {q.singleAttempt ? 'Une seule tentative terminée autorisée.' : 'Tu peux refaire ce QCM.'}
        </li>
        <li>
          {q.immediate ? 'Correction après chaque réponse.' : 'Pas de correction pendant le QCM.'}
        </li>
        <li>{q.showScore ? 'Note affichée à la fin.' : 'Note masquée.'}</li>
        <li>{q.allowReview ? 'Corrigé disponible après la remise.' : 'Pas de corrigé final.'}</li>
      </ul>
      <p>
        {q.progress
          ? 'Reprise à la question ' +
            (q.progress.position + 1) +
            ' · ' +
            duration(q.progress.durationMs)
          : 'Le chronomètre démarre quand tu cliques sur « Démarrer ».'}{' '}
        Tu peux faire une pause et reprendre plus tard.
      </p>
      <ErrorNotice error={error} />
      <div className="line">
        <button disabled={busy} onClick={back}>
          Retour
        </button>
        <button className="primary" disabled={busy} onClick={begin}>
          {q.progress ? 'Reprendre' : 'Démarrer'}
        </button>
      </div>
    </section>
  );
}

function QuizProgress({ items }: { items: Available[] }) {
  const done = items.filter((q) => q.completed).length;
  const left = items.length - done;
  return (
    <div className="quiz-completion">
      <div className="line">
        <strong>
          {done} / {items.length} QCM terminé{done > 1 ? 's' : ''}
        </strong>
        <strong>{Math.round((100 * done) / items.length)} %</strong>
      </div>
      <progress aria-label="QCM terminés" value={done} max={items.length} />
      <small>{left ? left + ' à terminer' : 'Tout est terminé !'}</small>
    </div>
  );
}

export function StudentQuizzes() {
  const review = useMutation({
    mutationFn: async (id: number) => (await api.get<Review>('quizzes/' + id + '/review')).data
  });
  const user = useAuthStore((s) => s.user);
  const [selected, choose] = useState<number>();
  const [params] = useSearchParams();

  const { data, error, refetch } = useQuery({
    queryKey: ['available', user?.id],
    queryFn: async () => (await api.get<Available[]>('quizzes/available')).data
  });
  const quizzes = data ?? [];
  const intro = quizzes.find((q) => q.id === selected && !q.locked);
  const folders = new Map<number, Named & { items: Available[] }>();
  const loose: Available[] = [];
  for (const q of quizzes) {
    if (!q.folder) {
      loose.push(q);
      continue;
    }
    const folder = folders.get(q.folder.id) ?? { ...q.folder, items: [] as Available[] };
    folder.items.push(q);
    folders.set(folder.id, folder);
  }
  const themes = [...folders.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const current = folders.get(Number(params.get('dossier')));
  const visible = current?.items ?? loose;
  const start = useMutation({
    onSuccess: () => choose(undefined),
    mutationFn: async (id: number) => (await api.post<Session>('quizzes/' + id + '/start')).data
  });
  return (
    <main className="quiz">
      {intro ? (
        <Briefing
          q={intro}
          busy={start.isPending}
          error={start.error}
          back={() => {
            choose(undefined);
            start.reset();
          }}
          begin={() => start.mutate(intro.id)}
        />
      ) : review.data ? (
        <Correction
          value={review.data}
          close={() => {
            review.reset();
            void refetch();
          }}
        />
      ) : start.data ? (
        <Attempt
          session={start.data}
          finish={() => {
            start.reset();
            void refetch();
          }}
        />
      ) : (
        <>
          <div className="line">
            {current && (
              <Link className="flex items-center gap-2 font-bold text-test-100" to="/qcm">
                <ArrowLeftIcon className="w-5" />
                Mes quiz
              </Link>
            )}
            <h1>{current?.name ?? 'Mes quiz'}</h1>
          </div>
          <ErrorNotice error={error} retry={refetch} resource="les quiz disponibles" />
          <ErrorNotice error={review.error} />
          {!data && !error && <Skeleton layout="list" />}
          {data?.length === 0 && (
            <section>Aucun QCM disponible pour vos classes pour le moment.</section>
          )}
          {!!quizzes.length && (
            <section className="compact">
              <QuizProgress items={current?.items ?? quizzes} />
            </section>
          )}
          {!current && themes.length > 0 && (
            <>
              <h2>Mes thèmes</h2>
              <div className="folder-grid">
                {themes.map((theme) => (
                  <Link className="student-folder" key={theme.id} to={'?dossier=' + theme.id}>
                    <span className="flex items-center gap-3">
                      <FolderIcon className="w-10 shrink-0 text-test-100" />
                      <strong className="flex-1 text-lg">{theme.name}</strong>
                      <ChevronRightIcon className="w-5 shrink-0" />
                    </span>
                    <QuizProgress items={theme.items} />
                  </Link>
                ))}
              </div>
            </>
          )}
          <div className="theme">
            {!current && !!visible.length && !!themes.length && (
              <h2 className="mt-6">Sans thème</h2>
            )}
            {visible.map((q) => (
              <section key={q.id} className="compact">
                <div className="line">
                  <h3>{q.title}</h3>
                  <span className={q.completed && !q.progress ? 'badge live' : 'badge'}>
                    {q.progress ? 'En pause' : q.completed ? 'Terminé' : 'À faire'}
                  </span>
                </div>
                <div className="line">
                  <div>
                    {q.finishedAt && (
                      <small>Réalisé le {new Date(q.finishedAt).toLocaleDateString('fr-FR')}</small>
                    )}
                    {q.score !== undefined && (
                      <strong className="block">
                        Note · {q.score} / {q.total}
                      </strong>
                    )}
                    {q.progress && (
                      <small className="block">
                        Question {q.progress.position + 1} · {duration(q.progress.durationMs)}
                      </small>
                    )}
                  </div>
                  <div className="actions">
                    {q.completed && q.allowReview && (
                      <button disabled={review.isPending} onClick={() => review.mutate(q.id)}>
                        Voir le corrigé
                      </button>
                    )}
                    {!q.locked && (
                      <button
                        className="primary"
                        disabled={review.isPending}
                        onClick={() => choose(q.id)}
                      >
                        {q.progress ? 'Reprendre' : q.completed ? 'Refaire' : 'Ouvrir'}
                      </button>
                    )}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

type PastAttempt = {
  id: number;
  quizId: number;
  title: string;
  finishedAt: string;
  durationMs: number;
  allowReview: boolean;
  score?: number;
  total?: number;
};

export function QuizHistory({ studentId }: { studentId?: number }) {
  const id = useAuthStore((s) => s.user?.id);
  const { data, error, refetch, isPending } = useQuery({
    queryKey: ['results', id, studentId],
    queryFn: async () =>
      (
        await api.get<PastAttempt[]>(
          studentId === undefined ? 'quizzes/results' : 'quizzes/results/student/' + studentId
        )
      ).data
  });
  const review = useMutation({
    mutationFn: async (a: PastAttempt) =>
      (await api.get<Review>('quizzes/' + a.quizId + '/review/' + a.id)).data
  });
  return (
    <div className="quiz">
      {review.data ? (
        <Correction history value={review.data} close={() => review.reset()} />
      ) : (
        <>
          <p>Tentatives terminées, de la plus récente à la plus ancienne.</p>
          <ErrorNotice error={error} retry={refetch} resource="l'historique des quiz" />
          <ErrorNotice error={review.error} />
          {isPending && <Skeleton layout="list" />}
          {data?.length === 0 && (
            <section>
              <p>Aucun quiz terminé pour le moment.</p>
              {studentId === undefined && (
                <Link className="font-bold text-test-100" to="/qcm">
                  Voir mes quiz →
                </Link>
              )}
            </section>
          )}
          {data?.map((a) => (
            <section className="compact" key={a.id}>
              <div className="line">
                <h2>{a.title}</h2>
                <strong className="badge">
                  {a.score === undefined ? 'Note masquée' : a.score + ' / ' + a.total}
                </strong>
              </div>
              <div className="line">
                <small>
                  <time dateTime={a.finishedAt}>
                    {new Date(a.finishedAt).toLocaleString('fr-FR', {
                      dateStyle: 'long',
                      timeStyle: 'short'
                    })}
                  </time>{' '}
                  · {duration(a.durationMs)}
                </small>
                {a.allowReview && (
                  <button disabled={review.isPending} onClick={() => review.mutate(a)}>
                    Voir le corrigé
                  </button>
                )}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

export function StudentProfile() {
  const [params] = useSearchParams();
  const welcome = params.has('bienvenue');
  const navigate = useNavigate();
  const [editing, edit] = useState(welcome);
  const [saved, success] = useState(false);
  const { data, error, refetch } = useStudentProfile();
  if (error) return <ErrorNotice error={error} retry={refetch} resource="le profil" />;
  if (!data) return <Skeleton layout="list" />;
  return (
    <ProfileLayout student firstName={data.firstName} lastName={data.lastName}
      details={[[ 'Identifiant', data.login ], [ 'Classes', data.classes.join(', ') || 'Aucune classe active' ]]}
      action={<Link className="flex items-center gap-1 font-bold text-test-100 hover:underline" to="/qcm">
        Voir mes quiz <ChevronRightIcon className="h-4 w-4" />
      </Link>}>
      {editing ? (
        <div className="quiz !m-0 !p-0 [&_section]:!m-0 [&_section]:!border-0 [&_section]:!p-0 [&_section]:!shadow-none">
        <StudentPassword
          close={(ok) => {
            if (welcome && !ok) {
              navigate('/qcm', { replace: true });
              return;
            }
            edit(false);
            success(ok);
            navigate('/profile', { replace: true });
          }}
        />
        </div>
      ) : (
        <>
          <h2 className="flex items-center gap-2 !text-xl !font-bold">
            <LockClosedIcon className="h-6 w-6 text-test-100" /> Mot de passe
          </h2>
          {saved ? <p role="status" className="text-green-800">Ton mot de passe a été modifié.</p>
            : <p>Choisis un mot de passe personnel d’au moins 8 caractères et garde-le pour toi.</p>}
          <button className={profileButton + ' mt-auto'} onClick={() => edit(true)}>Modifier mon mot de passe</button>
        </>
      )}
    </ProfileLayout>
  );
}

function FolderAccess({
  id,
  library,
  reload
}: {
  id: number;
  library: Library;
  reload: () => Promise<void>;
}) {
  const [selected, select] = useState('');
  const items = library.quizzes.filter((q) => q.folderId === id);
  const missing = items.filter((q) => !q.classIds.includes(Number(selected))).length;
  const access = useMutation({
    mutationFn: async () =>
      (
        await api.post<{ added: number }>('quizzes/folders/' + id + '/access', {
          classId: Number(selected)
        })
      ).data,
    onSuccess: reload
  });
  if (!items.length || !library.classes.length) return null;
  return (
    <section className="compact">
      <h2>Accès au dossier</h2>
      <p>
        La classe aura accès aux {items.length} QCM du dossier dès leur mise en ligne, quel que soit
        le filtre.
      </p>
      <div className="line">
        <select
          aria-label="Classe à autoriser"
          className="min-w-0 flex-1 basis-44"
          value={selected}
          disabled={access.isPending}
          onChange={(e) => {
            select(e.target.value);
            access.reset();
          }}
        >
          <option value="">Choisir une classe</option>
          {library.classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          className="primary"
          disabled={!selected || !missing || access.isPending}
          onClick={() => access.mutate()}
        >
          Autoriser tous les QCM
        </button>
      </div>
      {selected && !missing && (
        <p role="status">Cette classe est autorisée pour tous les QCM du dossier.</p>
      )}
      <ErrorNotice error={access.error} />
    </section>
  );
}
