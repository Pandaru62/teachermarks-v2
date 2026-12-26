import { Skeleton, ErrorNotice } from './components/ui/RequestState';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from './api/apiClient';
import { useAuthStore } from './hooks/useAuthStore';
import './Quiz.css';
type Named = { id: number; name: string };
type Student = { id: number; firstName: string; lastName: string; user: { login: string } | null };
type Group = Named & { students: { student: Student }[] };

const fullName = (s: Student) => s.firstName + ' ' + s.lastName;

function Credentials({ student: s, reload }: { student: Student; reload: () => Promise<void> }) {
  const [editing, edit] = useState(false);
  const [login, setLogin] = useState(s.user?.login ?? '');
  const [password, setPassword] = useState('');
  const suggest = useMutation({
    mutationFn: async () =>
      (
        await api.post<{ login: string; password: string }>(
          'student-accounts/' + s.id + '/suggestion'
        )
      ).data,
    onSuccess: (values) => {
      setLogin(values.login);
      setPassword(values.password);
      edit(true);
    },
    gcTime: 0
  });
  const save = useMutation({
    mutationFn: () =>
      api.post('student-accounts/' + s.id, { login, password: password || undefined }),
    onSuccess: async () => {
      setPassword('');
      await reload();
      edit(false);
    }
  });
  return (
    <section>
      <div className="line">
        <div>
          <h2>{fullName(s)}</h2>
          <p>{s.user?.login ?? 'Sans compte'}</p>
        </div>
        {!editing && (
          <button
            disabled={suggest.isPending}
            onClick={() => {
              save.reset();
              if (!s.user) {
                suggest.mutate();
                return;
              }
              setLogin(s.user.login);
              edit(true);
            }}
          >
            {suggest.isPending ? 'Préparation…' : s.user ? 'Modifier les accès' : 'Créer un accès'}
          </button>
        )}
      </div>
      <ErrorNotice error={suggest.error} />
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <label>
            Identifiant
            <input
              required
              autoComplete="off"
              minLength={3}
              maxLength={64}
              value={login}
              onChange={(e) => setLogin(e.target.value)}
            />
          </label>
          <small>
            3 à 64 caractères. Lettres sans accents, chiffres, point, tiret et tiret bas.
          </small>
          <label>
            {s.user ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe'}
            <input
              type="password"
              autoComplete="new-password"
              required={!s.user}
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <small>
            8 caractères minimum.{' '}
            {!s.user && 'Proposition : nom.prenom, complété par des zéros si nécessaire. '}
            Transmettez les accès en privé. Le mot de passe ne sera plus visible après
            enregistrement.
          </small>
          <ErrorNotice error={save.error} />
          <div className="line">
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => {
                setPassword('');
                suggest.reset();
                edit(false);
              }}
            >
              Annuler
            </button>
            <button className="primary" disabled={save.isPending}>
              Enregistrer
            </button>
          </div>
        </form>
      ) : (
        save.isSuccess && <p role="status">Accès enregistrés</p>
      )}
    </section>
  );
}

export default function StudentAccounts() {
  const user = useAuthStore((s) => s.user);
  const [group, select] = useState<number>();
  const { data, error, refetch } = useQuery({
    queryKey: ['student-accounts', user?.id],
    queryFn: async () => (await api.get<Group[]>('student-accounts')).data
  });
  const bulk = useMutation({
    mutationFn: async (id: number) =>
      (await api.post<{ created: number }>('student-accounts/class/' + id)).data,
    onSuccess: async () => {
      await refetch();
    }
  });
  const current = data?.find((c) => c.id === group) ?? data?.[0];
  return (
    <main className="quiz">
      <Link to="/forms">← Mes classes</Link>
      <h1>Accès élèves</h1>
      <ErrorNotice error={error} retry={refetch} resource="les accès élèves" />
      {current ? (
        <>
          <section>
            <label>
              Classe
              <select
                value={current.id}
                disabled={bulk.isPending}
                onChange={(e) => {
                  bulk.reset();
                  select(Number(e.target.value));
                }}
              >
                {data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <p>
              {current.students.filter(({ student }) => student.user).length} compte(s) sur{' '}
              {current.students.length} élèves
            </p>
            <button
              className="primary"
              disabled={bulk.isPending || current.students.every(({ student }) => student.user)}
              onClick={() => bulk.mutate(current.id)}
            >
              {bulk.isPending ? 'Création en cours…' : 'Créer tous les accès manquants'}
            </button>
            <small>
              Seuls les élèves sans compte sont concernés. Identifiant <b>prenom.nom</b>, suivi d'un
              numéro en cas de doublon. Mot de passe initial <b>nom.prenom</b>, sans numéro.
              Utilisez des minuscules sans accents, espaces ni tirets.
            </small>
            <p>
              Ce mot de passe est prévisible. Demandez aux élèves de le modifier dès la première
              connexion.
            </p>
            {bulk.data && <p role="status">{bulk.data.created} accès créé(s).</p>}
            <ErrorNotice error={bulk.error} />
          </section>
          {current.students.map(({ student }) => (
            <Credentials
              key={current.id + '-' + student.id + '-' + !!student.user}
              student={student}
              reload={async () => {
                await refetch();
              }}
            />
          ))}
        </>
      ) : data ? (
        <p>Aucune classe active.</p>
      ) : (
        !error && <Skeleton layout="list" />
      )}
    </main>
  );
}
