import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { useParams } from "react-router-dom";
import SkillForm from "../../components/forms/SkillForm";
import useSkillQuery from "../../hooks/skill/useSkillQuery";

export default function SkillEditPage() {

    const skillId = Number(useParams().id);
    const {skill, skillError, skillRefetch, skillLoading} = useSkillQuery(skillId);

    return (
        <>
            {skillLoading && <Skeleton layout="form" />}
            <ErrorNotice error={skillError} retry={skillRefetch} resource="la compétence" />
            {skill && (
                <SkillForm
                        initialValues={{ name: skill.name, description: skill.description, abbreviation: skill.abbreviation }}
                        editSkillId={skillId}
                />    
            )}
        </>
    )

}