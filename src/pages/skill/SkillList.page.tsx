import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";

import SkillList from "../../components/skillList";
import TopCard from "../../components/ui/topCard";
import DefaultLinkButton from "../../components/ui/defaultLinkButton";
import useSkillsQuery from "../../hooks/skill/useSkillsQuery";

export default function SkillListPage() {

    const { skills, skillsError, skillsRefetch, skillsLoading } = useSkillsQuery()
    

    const title2 = !skills ? "" : skills.length ? "Bonjour" : "Attention";
    const paragraph = !skills ? "" : skills.length ? "Voici les compétences que vous évaluez." : "Vous n’avez pas encore renseigné de compétences.";

    return (
        <div className="flex flex-col lg:gap-5">
            <TopCard
                cardClass=""
                title1 = "Mes compétences"
                title2= {title2}
                paragraph={paragraph}
            />
            {skills && (<SkillList skills={skills} />)}
            <ErrorNotice error={skillsError} retry={skillsRefetch} resource="les compétences" />
            {skillsLoading && <Skeleton layout="list" />}

            <DefaultLinkButton
                to="/skills/new"
                label="ajouter une compétence"
                height={60}
            />
        </div>
    )
}