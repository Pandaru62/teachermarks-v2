import { SkillLevelEnum, StudentTestByStudentInterface } from '../../interfaces/student-test.interface';

export function skillProgression(tests: StudentTestByStudentInterface[]) {
  const events = tests
    .filter(row => !row.isAbsent && !row.isUnmarked)
    .map(row => ({
      test: row.test,
      entries: row.studenttesthasskill.filter(({ level }) =>
        level !== SkillLevelEnum.NN && level !== SkillLevelEnum.ABS)
    }))
    .filter(event => event.entries.length)
    .sort((a, b) => Date.parse(a.test.date) - Date.parse(b.test.date) || a.test.id - b.test.id);

  const series = new Map<number, { label: string; data: (number | null)[] }>();
  events.forEach(({ entries }, index) => {
    for (const { skill, level } of entries) {
      const line = series.get(skill.id) ?? {
        label: skill.name,
        data: Array<number | null>(events.length).fill(null)
      };
      line.data[index] = Number(level.slice(3));
      series.set(skill.id, line);
    }
  });
  return { tests: events.map(event => event.test), lines: Array.from(series.values()) };
}
