import { useState } from 'react';
import { AdjustmentsHorizontalIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import TestInterface, { TrimesterEnum } from '../../interfaces/test.interface';
import { emptyFilters, type TestFilters } from '../../utils/listOrder';
import DateOrder from './DateOrder';

interface Props {
  tests: TestInterface[];
  count: number;
  filters: TestFilters;
  onChange: (filters: TestFilters) => void;
  oldestFirst: boolean;
  onOrder: (value: boolean) => void;
}

function options(names: (string | undefined)[]) {
  return [...new Set(names.filter((name): name is string => !!name))]
    .sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
}

export default function TestFilterSection({ tests, count, filters, onChange, oldestFirst, onOrder }: Props) {
  const [open, setOpen] = useState(false);
  const groups = [
    ['terms', 'Trimestre', Object.values(TrimesterEnum)],
    ['classes', 'Classe', options(tests.map(t => t.schoolclass?.name))],
    ['tags', 'Tag', options(tests.map(t => t.testTag?.name))]
  ] as const;
  const active = groups.reduce((sum, [key]) => sum + filters[key].length, 0);

  return (
    <section aria-label="Recherche et filtres" className="w-[96%] rounded-xl bg-white p-3 text-sm shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex min-h-10 min-w-0 basis-full items-center gap-2 rounded-lg border border-gray-300 px-3 focus-within:border-[#076a87] sm:flex-1">
          <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-gray-600" />
          <input type="search" aria-label="Rechercher une évaluation" placeholder="Rechercher une évaluation"
            className="w-full min-w-0 bg-transparent text-base outline-none"
            value={filters.search} onChange={event => onChange({ ...filters, search: event.target.value })} />
        </label>
        <button type="button" aria-expanded={open} aria-controls="test-filters" onClick={() => setOpen(!open)}
          className={'flex min-h-10 flex-auto items-center justify-center gap-1 rounded-lg px-2 font-semibold sm:flex-none ' +
            (open || active ? 'bg-amber-300 text-black' : 'bg-gray-100 hover:bg-gray-200')}>
          <AdjustmentsHorizontalIcon className="h-5 w-5" />
          Filtres{active > 0 && ' (' + active + ')'}
        </button>
        <DateOrder oldestFirst={oldestFirst} onChange={onOrder} />
      </div>
      <div id="test-filters" hidden={!open}>
        {groups.map(([key, title, values]) => values.length > 0 && (
          <fieldset key={key} className="mt-3 min-w-0">
            <legend className="mb-1 font-semibold">{title}</legend>
            <div className="flex flex-wrap gap-1.5">
              {values.map(value => {
                const selected = filters[key].includes(value);
                return (
                  <button type="button" key={value} aria-pressed={selected}
                    onClick={() => onChange({ ...filters, [key]: selected
                      ? filters[key].filter(item => item !== value) : [...filters[key], value] })}
                    className={'max-w-full break-words rounded-full border px-3 py-1.5 ' +
                      (selected ? 'border-[#076a87] bg-[#076a87] text-white' : 'border-gray-300 hover:bg-gray-100')}>
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-gray-700">
        <span role="status">{count ? count + (count === 1 ? ' évaluation' : ' évaluations') : 'Aucune évaluation trouvée'}</span>
        {(active > 0 || filters.search) && (
          <button type="button" className="font-semibold text-[#076a87] hover:underline"
            onClick={() => onChange(emptyFilters)}>Réinitialiser</button>
        )}
      </div>
    </section>
  );
}
