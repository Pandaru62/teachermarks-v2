import type { SchoolClassWithPupilsAndAveragesInterface } from '../interfaces/schoolclass.interface';
import type TestInterface from '../interfaces/test.interface';

type Pupil = SchoolClassWithPupilsAndAveragesInterface['pupils'][number];
export type PupilOrder = { key: 'name' | keyof Pupil['results']; ascending: boolean };
const french = new Intl.Collator('fr', { sensitivity: 'base', numeric: true });

export function orderPupils(pupils: Pupil[], { key, ascending }: PupilOrder) {
  const direction = ascending ? 1 : -1;
  return [...pupils].sort((a, b) => {
    const name = french.compare(a.lastName, b.lastName) || french.compare(a.firstName, b.firstName);
    if (key === 'name') return direction * name;
    const left = a.results[key];
    const right = b.results[key];
    if (left == null || right == null) return Number(left == null) - Number(right == null) || name;
    return direction * (left - right) || name;
  });
}

export function byDate(oldestFirst: boolean) {
  return (a: Pick<TestInterface, 'date' | 'id'>, b: Pick<TestInterface, 'date' | 'id'>) =>
    (oldestFirst ? 1 : -1) * (new Date(a.date).getTime() - new Date(b.date).getTime() || a.id - b.id);
}

export const emptyFilters = { search: '', classes: [] as string[], terms: [] as string[], tags: [] as string[] };
export type TestFilters = typeof emptyFilters;

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function filterTests(tests: TestInterface[], filters: TestFilters) {
  const { classes, terms, tags, search } = filters;
  const query = normalize(search.trim());
  return tests.filter(test =>
    (!terms.length || terms.includes(test.trimester)) &&
    (!classes.length || classes.includes(test.schoolclass?.name ?? '')) &&
    (!tags.length || tags.includes(test.testTag?.name ?? '')) &&
    (!query || normalize(test.name).includes(query))
  );
}
