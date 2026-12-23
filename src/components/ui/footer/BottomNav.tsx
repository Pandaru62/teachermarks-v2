import { studentNavigation } from '../studentNavigation';
import { useAuthStore } from '../../../hooks/useAuthStore';
// components/ui/BottomNav.tsx
import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  UsersIcon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  QuestionMarkCircleIcon
} from '@heroicons/react/24/solid';
import {
  HomeIcon as HomeOutline,
  UsersIcon as UsersOutline,
  PlusCircleIcon as PlusCircleOutline,
  ClipboardDocumentListIcon as ClipboardOutline,
  QuestionMarkCircleIcon as QuestionMarkCircleIconOutline
} from '@heroicons/react/24/outline';

const navItems = [
  { to: '/', label: 'Accueil', Icon: HomeIcon, IconOutline: HomeOutline },
  { to: '/forms', label: 'Classes', Icon: UsersIcon, IconOutline: UsersOutline },
  { to: '/tests/new', label: 'Créer', Icon: PlusCircleIcon, IconOutline: PlusCircleOutline },
  {
    to: '/tests',
    label: 'Évaluations',
    Icon: ClipboardDocumentListIcon,
    IconOutline: ClipboardOutline
  },
  {
    to: '/qcm',
    label: 'Quiz',
    Icon: QuestionMarkCircleIcon,
    IconOutline: QuestionMarkCircleIconOutline
  }
];

export default function BottomNav() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  if (!user) return null;
  const items = user.role === 'STUDENT' ? studentNavigation : navItems;

  const isItemActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to === '/tests') {
      // actif sur /tests, /tests/123, /tests/123/edit... mais pas /tests/new
      return location.pathname.startsWith('/tests') && !location.pathname.startsWith('/tests/new');
    }
    return location.pathname.startsWith(to);
  };

  return (
    <nav
      aria-label="Navigation mobile"
      className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.05)]"
    >
      <ul className="flex justify-around items-center h-16">
        {items.map(({ to, label, Icon, IconOutline }) => {
          const active = isItemActive(to);
          return (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
                  active ? 'text-test-100' : 'text-blue-gray-600'
                }`}
              >
                {active ? (
                  <>
                    <Icon className="w-6 h-6" />
                    <span className="text-[11px] font-semibold">{label}</span>
                  </>
                ) : (
                  <>
                    <IconOutline className="w-6 h-6" />
                    <span className="text-[11px]">{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
