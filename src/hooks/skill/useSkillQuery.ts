import { useQuery } from "@tanstack/react-query";
import SkillInterface from "../../interfaces/skill.interface";
import { getSkillById } from "../../api/skill";

export default function useSkillQuery(id: number) {

    const {
        data: skill,
        isLoading: skillLoading,
        error: skillError,
        refetch: skillRefetch,
      } = useQuery<SkillInterface>({
        queryKey: ["skill", id],
        queryFn: () => getSkillById(id)
      });


    return( 
        {skill,
        skillLoading,
        skillRefetch, skillError})
  }