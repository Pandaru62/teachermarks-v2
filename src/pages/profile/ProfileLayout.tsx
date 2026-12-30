import type { ReactNode } from 'react';
import { AcademicCapIcon, IdentificationIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import Wrapper from '../../components/ui/wrapper';

type Props = {
  firstName?: string;
  lastName?: string;
  student?: boolean;
  details: [string, string | undefined][];
  action: ReactNode;
  children: ReactNode;
};

export const profileButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-test-300 px-4 py-3 font-bold text-black hover:brightness-95';

export default function ProfileLayout({ firstName, lastName, student, details, action, children }: Props) {
  const initials = (firstName?.trim().charAt(0) ?? '') + (lastName?.trim().charAt(0) ?? '');
  return (
    <Wrapper extraClass="my-6 text-[#21364b] [overflow-wrap:anywhere]">
      <h1 className="mb-4 font-logo text-test-100">Mon profil</h1>
      <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl bg-test-100 p-5 text-white sm:gap-6 sm:p-8">
        <div aria-hidden="true" className="absolute -bottom-28 -right-14 h-64 w-64 rounded-full border-[34px] border-test-200/30" />
        <AcademicCapIcon aria-hidden="true" className="absolute right-10 hidden h-24 w-24 -rotate-12 text-white/20 sm:block" />
        <div aria-hidden="true" className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white text-2xl font-bold uppercase text-test-100 ring-4 ring-test-200 sm:h-20 sm:w-20 sm:text-3xl">
          {initials || <UserCircleIcon className="h-10 w-10" />}
        </div>
        <div className="relative min-w-0 sm:pr-28">
          <span className="text-xs font-bold uppercase tracking-widest text-white/90">{student ? 'Élève' : 'Professeur'}</span>
          <p className="text-2xl font-bold sm:text-3xl">{firstName || lastName ? [firstName, lastName].join(' ') : 'Mon compte'}</p>
        </div>
      </div>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2 md:items-stretch">
        <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="flex items-center gap-2 !text-xl !font-bold">
            <IdentificationIcon className="h-6 w-6 text-test-100" /> Mes informations
          </h2>
          <dl className="space-y-3">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-gray-700">{label}</dt>
                <dd className="font-semibold">{value || 'Non renseigné'}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex flex-col">{action}</div>
        </section>
        <div className="flex min-w-0 flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          {children}
        </div>
      </div>
    </Wrapper>
  );
}
