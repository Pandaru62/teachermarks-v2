import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { useParams } from "react-router-dom";
import TestForm from "../../components/forms/TestForm";
import Wrapper from "../../components/ui/wrapper";
import useSchoolClassesQueries from "../../hooks/schoolClass/useSchoolClassesQueries";
import useTestQuery from "../../hooks/test/useTestQuery";

export default function TestEditPage() {

    const testId = Number(useParams().id);
    const {test, testError, testRefetch, testLoading} = useTestQuery(testId);
    const {schoolClasses,schoolClassesLoading,schoolClassesError, schoolClassesRefetch} = useSchoolClassesQueries();

    return(
        <Wrapper>
            <ErrorNotice error={testError} retry={testRefetch} resource="l’évaluation" />
            {schoolClassesError && <ErrorNotice error={schoolClassesError} retry={schoolClassesRefetch} resource="les classes" />}
            {(testLoading || schoolClassesLoading) && <Skeleton layout="form" />}
            {test && schoolClasses && (
                <TestForm
                initialValues={{
                    name: test.name,
                    coefficient: test.coefficient,
                    isBonus: test.isBonus ?? false,
                    date: new Date(test.date).toISOString().split('T')[0],
                    description: test.description ?? "",
                    scale: test.scale,
                    trimester: test.trimester,
                    schoolClassId: test.schoolClassId,
                    skills: test.skills,
                    testTagId: test.testTag?.id ?? null
                }}
                schoolClasses={schoolClasses}
                editTestId={testId}
            />
            )}
        </Wrapper>
    )
}