import { averageOnTwenty, bonusAverage } from "./bonus-average";
import StudentTestInterface, { SkillLevelEnum, StudentTestByStudentInterface } from "../../interfaces/student-test.interface";
import { TrimesterEnum } from "../../interfaces/test.interface";

export default function calculateAverage(numbers : number[]): number {
    return (numbers.reduce((acc, number) => acc + number, 0)/numbers.length)
}

export function getTestAverageMark(studentTests: StudentTestInterface[]): number | null {
    const marks = studentTests
        .filter(st => !st.isAbsent && !st.isUnmarked && st.mark != null)
        .map(st => Number(st.mark))
        .filter(mark => !Number.isNaN(mark));

    if (marks.length === 0) return null;

    return marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
}

export function calculateStudentAverage(numbers : number[], totalScale : number): number {
    return ((numbers.reduce((acc, number) => acc + number, 0)/totalScale)*20)
}


export function getStudentAverage(studentTests: StudentTestByStudentInterface[]): number {
  return averageOnTwenty(studentTests) ?? Number.NaN;
}

export interface StudentAverageByTrimesterInterface {
  trimester: TrimesterEnum | "ANNUAL";
  average: number;
}

export function annualAverage(values: (number | undefined)[]) {
  return calculateAverage(values.filter((v): v is number => Number.isFinite(v)));
}

export function getStudentAverageByTrimester(
  studentTests: StudentTestByStudentInterface[]
): StudentAverageByTrimesterInterface[] {
  const averages = Object.values(TrimesterEnum).map((trimester) => ({
    trimester,
    average: getStudentAverage(
      studentTests.filter((studentTest) => studentTest.test.trimester === trimester)
    ),
  }));

  return [
    ...averages,
    {
      trimester: "ANNUAL",
      average: annualAverage(averages.map(a => a.average)),
    },
  ];
}

export function countAbsent(studentTests : StudentTestInterface[]): number {
    return studentTests.filter((sT) => sT.isAbsent === true).length
}

export function countUnmarked(studentTests : StudentTestInterface[]): number {
    return studentTests.filter(
        (sT) => sT.isUnmarked === true
    ).length
}

export function countMarked(studentTests : StudentTestInterface[]): number {
    return studentTests.filter((sT) => sT.isAbsent === false && sT.isUnmarked === false).length
}

export function applyAverageSkillLevel(average : number) : SkillLevelEnum {
    if (average > 3.6) {
        return SkillLevelEnum.LVL4
    }
    if (average > 2.9) {
        return SkillLevelEnum.LVL3
    }
    if (average > 1.9) {
        return SkillLevelEnum.LVL2
    }
    if (average > 0.9) {
        return SkillLevelEnum.LVL1
    }
    return SkillLevelEnum.LVL0

}

export function getAverageSkillById(studentTests : StudentTestInterface[] | StudentTestByStudentInterface[], skillId: number, retained?: Set<number>) : {average: number, level : SkillLevelEnum} {
    
    const scores = studentTests.flatMap(st => {
      if (st.isAbsent || st.isUnmarked) return [];
      const bonus = "test" in st && st.test.isBonus;
      return st.studenttesthasskill.flatMap(({ skill, level }) => {
        if (skill.id !== skillId || level === SkillLevelEnum.ABS || level === SkillLevelEnum.NN) return [];
        return [{ id: st.id, earned: Number(level.slice(3)), possible: 1, bonus }];
      });
    });
    const average = bonusAverage(scores, retained) ?? Number.NaN;
    return {
      average,
      level: Number.isFinite(average) ? applyAverageSkillLevel(average) : SkillLevelEnum.NN
    };
}

export interface AverageBySkillByTrimesterInterface {
    trimester: TrimesterEnum;
    skills: {
      id: number;
      name: string;
      result: number;
    }[];
  }


export function getAverageBySkillByTrimester(
  studentTests: StudentTestByStudentInterface[],
  uniqueSkills: { id: number; name: string; abbr: string }[]
) : AverageBySkillByTrimesterInterface[] {
  return Object.values(TrimesterEnum).map(trimester => {
    const rows = studentTests.filter(st => st.test.trimester === trimester);
    return {
      trimester,
      skills: uniqueSkills.map(({ id, name }) => ({
        id, name, result: getAverageSkillById(rows, id).average
      }))
    };
  });
}


// Each result belongs to one trimester, so the sets can be shared across groups.
export function getRetainedBonuses(rows: StudentTestByStudentInterface[]) {
  const marks = new Set<number>();
  const skills = new Map<number, Set<number>>();
  const groups = Object.values(TrimesterEnum).map(period => rows.filter(row => row.test.trimester === period));

  for (const group of groups) {
    const bonuses = group.filter(row => row.test.isBonus);
    if (!bonuses.length) continue;
    averageOnTwenty(group, marks);
    const ids = new Set(bonuses.flatMap(row => row.studenttesthasskill.map(entry => entry.skill.id)));
    for (const id of ids) {
      const retained = skills.get(id) ?? new Set<number>();
      getAverageSkillById(group, id, retained);
      skills.set(id, retained);
    }
  }
  return { marks, skills };
}
