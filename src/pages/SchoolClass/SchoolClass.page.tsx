import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import {Link} from "react-router-dom";
import Wrapper from "../../components/ui/wrapper";
import useSchoolClassesQueries from "../../hooks/schoolClass/useSchoolClassesQueries";
import { Typography } from "@material-tailwind/react";
import SchoolClassCards from "../../components/ui/SchoolClassCards";
import smilingPostit from "../../assets/smiling_postit.svg";

export default function SchoolClassPage() {

    const { schoolClasses, schoolClassesError, schoolClassesRefetch, schoolClassesLoading } = useSchoolClassesQueries()

    return(
        <Wrapper extraClass="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-test-100/10 border border-test-100/15 rounded-2xl px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-test-100/15 flex items-center justify-center">
                        <img src={smilingPostit} alt="" className="w-6 h-6" />
                    </div>
                    <Typography as="h2" className="text-lg font-semibold text-test-100">
                        Mes classes
                    </Typography>
                </div>
                <Typography className="text-sm text-test-100/70">
                    {schoolClasses && (schoolClasses.length > 0 ?
                        "Vos élèves n'attendent plus que vous !" : 
                        "Vous n'avez pas encore de classe en charge")
                    }
                </Typography>
            </div>
            <Link className="self-start rounded-xl bg-white px-5 py-3 shadow font-semibold" to="/acces-eleves">Gérer les comptes utilisateurs élèves →</Link>

            <div>
                <ErrorNotice error={schoolClassesError} retry={schoolClassesRefetch} resource="les classes" />
                {schoolClassesLoading && (<Skeleton layout="cards" />)}
                {schoolClasses && (
                <SchoolClassCards schoolClasses={schoolClasses || []} />
                )}
            </div>
            
            <div>
                {schoolClasses?.length === 0 && (
                <Typography className="text-center font-semibold">
                    Timéo cherche sa classe
                </Typography>
                )}
            </div>
           
        </Wrapper>
    )
}

