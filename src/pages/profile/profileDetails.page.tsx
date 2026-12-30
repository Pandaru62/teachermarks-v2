import { Dialog, DialogBody, DialogHeader } from '@material-tailwind/react';
import { CalendarDaysIcon, PencilSquareIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import PreferencesForm from '../../components/forms/PreferencesForm';
import ProfileForm from '../../components/forms/ProfileForm';
import { useAuthStore } from '../../hooks/useAuthStore';
import ProfileLayout, { profileButton } from './ProfileLayout';

export default function ProfileDetailsPage() {
  const [editing, setEditing] = useState(false);
  const user = useAuthStore(s => s.user);
  const close = () => setEditing(false);

  return (
    <ProfileLayout firstName={user?.firstname} lastName={user?.lastname}
      details={[[ 'Adresse e-mail', user?.email ], [ 'Établissement', user?.school ]]}
      action={
        <button type="button" className={profileButton} onClick={() => setEditing(true)}>
          <PencilSquareIcon className="h-5 w-5" /> Modifier mon profil
        </button>
      }>
      <h2 className="flex items-center gap-2 !text-xl !font-bold">
        <CalendarDaysIcon className="h-6 w-6 text-test-100" /> Trimestre actuel
      </h2>
      {user?.school ? <PreferencesForm /> : (
        <p>Renseignez votre établissement dans « Modifier mon profil » pour choisir le trimestre actuel.</p>
      )}
      <Dialog open={editing} handler={close} size="sm" className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="justify-between gap-2">
          Modifier mon profil
          <button type="button" aria-label="Fermer" onClick={close} className="rounded-full p-2 hover:bg-gray-100">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </DialogHeader>
        <DialogBody><ProfileForm user={user} /></DialogBody>
      </Dialog>
    </ProfileLayout>
  );
}
