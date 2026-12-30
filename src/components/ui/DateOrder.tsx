import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/outline';

export default function DateOrder({ oldestFirst, onChange }: {
  oldestFirst: boolean;
  onChange: (value: boolean) => void;
}) {
  const Arrow = oldestFirst ? ArrowUpIcon : ArrowDownIcon;
  return (
    <button type="button" onClick={() => onChange(!oldestFirst)}
      title={oldestFirst ? 'Afficher les plus récentes en premier' : 'Afficher les plus anciennes en premier'}
      className="inline-flex min-h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-gray-100 px-3 text-sm font-semibold text-gray-900 hover:bg-gray-200">
      <Arrow className="h-4 w-4" />
      {oldestFirst ? 'Plus anciennes' : 'Plus récentes'}
    </button>
  );
}
