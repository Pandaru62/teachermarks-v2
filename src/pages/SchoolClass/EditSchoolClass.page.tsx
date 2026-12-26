import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { useParams } from "react-router-dom";
import SchoolClassForm from "../../components/forms/SchoolClassForm";
import useSchoolClassQuery from "../../hooks/schoolClass/useSchoolClassQuery";

export default function EditSchoolClassPage() {

    const classId = Number(useParams().id);
    const {schoolClass, schoolClassError, schoolClassRefetch, schoolClassLoading} = useSchoolClassQuery(classId);
    return (
        <>
            {schoolClassLoading && <Skeleton layout="form" />}
            <ErrorNotice error={schoolClassError} retry={schoolClassRefetch} resource="la classe" />
            {schoolClass &&
                (
                    <SchoolClassForm
                        initialValues={{ class_name: schoolClass.name, color: schoolClass.color }}
                        editClassId={classId}
                    />
                )
            }
        </>
    )
    
}

