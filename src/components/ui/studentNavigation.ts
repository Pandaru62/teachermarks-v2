import { QuestionMarkCircleIcon, ChartBarIcon, UserCircleIcon } from '@heroicons/react/24/solid';
import {
  QuestionMarkCircleIcon as QuizOutline,
  ChartBarIcon as ChartOutline,
  UserCircleIcon as ProfileOutline
} from '@heroicons/react/24/outline';

export const studentNavigation = [
  { to: '/qcm', label: 'Quiz', Icon: QuestionMarkCircleIcon, IconOutline: QuizOutline },
  { to: '/resultats', label: 'Résultats', Icon: ChartBarIcon, IconOutline: ChartOutline },
  { to: '/profile', label: 'Profil', Icon: UserCircleIcon, IconOutline: ProfileOutline }
];
