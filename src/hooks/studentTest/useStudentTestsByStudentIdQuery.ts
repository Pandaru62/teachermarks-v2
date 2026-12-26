import { useAuthStore } from "../useAuthStore";
import { useQuery } from "@tanstack/react-query";
import { StudentTestByStudentInterface } from "../../interfaces/student-test.interface";
import { getAllStudentTestsByStudentId } from "../../api/studenttest";
import { getAverageBySkillByTrimester, getAverageSkillById, getStudentAverageByTrimester } from "../../utils/calculations/average.function";

export default function useStudentTestsByStudentIdQuery(studentId? : number) {
    const userId = useAuthStore(s => s.user?.id);

    const {
      data: studentTests,
      isLoading: studentTestsLoading,
      error: studentTestsError,
        refetch: studentTestsRefetch,
    } = useQuery<StudentTestByStudentInterface[]>({
      queryKey: ["studentTestsByStudentId", studentId, userId],
      queryFn: () => getAllStudentTestsByStudentId(studentId),
    });

  const average = getStudentAverageByTrimester(studentTests ?? []);

  
  const uniqueSkills = Array.from(
    new Map(
      studentTests?.flatMap(test => test.studenttesthasskill)
      .map(skillEntry => [skillEntry.skill.id, 
        { 
          id: skillEntry.skill.id, 
          name: skillEntry.skill.name, 
          abbr: skillEntry.skill.abbreviation,
          avg: getAverageSkillById(studentTests, skillEntry.skill.id).average }])
    ).values()
  );

  const averageSkills = getAverageBySkillByTrimester(studentTests ?? [], uniqueSkills);

  return( 
      {
        studentTests,
        studentTestsLoading,
        studentTestsRefetch, studentTestsError,
        average,
        uniqueSkills,
        averageSkills
    })
  }
