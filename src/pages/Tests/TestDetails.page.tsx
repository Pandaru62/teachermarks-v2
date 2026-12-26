import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Card, Dialog } from "@material-tailwind/react";

import QuickEditModal from "../../components/editStudentTest/QuickEditModal";
import TestSummaryCard from "../../components/testDetails/TestSummaryCard";
import ResultsTableToolbar from "../../components/testDetails/ResultsTableToolbar";
import ResultsTable from "../../components/testDetails/ResultsTable";

import useTestQuery from "../../hooks/test/useTestQuery";
import useStudentTestsByTestIdQuery from "../../hooks/studentTest/useStudentTestsByTestIdQuery";
import useStudentsByClassQuery from "../../hooks/student/useStudentsByClassQuery";
import useTestResultsEditor from "../../hooks/studentTest/useTestResultsEditor";


export default function TestDetailsPage() {

    const navigate = useNavigate();
    const testId = Number(useParams().id);

    const { test, testError, testRefetch, testLoading } = useTestQuery(testId);

    const {
        studentTests,
        studentTestsError, studentTestsRefetch,
        studentTestsLoading,
        numAbsent,
        numUnmarked,
        numMarked,
        average
    } = useStudentTestsByTestIdQuery(testId);

    const { students, studentsError, studentsRefetch, studentsLoading } = useStudentsByClassQuery(
        test?.schoolClassId ?? 0
    );


    /*
    |--------------------------------------------------------------------------
    | Student test lookup
    |--------------------------------------------------------------------------
    */

    const studentTestByStudentId = useMemo(() => {

        if (!studentTests) {
            return new Map();
        }

        return new Map(
            studentTests.map(studentTest => [
                studentTest.student.id,
                studentTest
            ])
        );

    }, [studentTests]);


    /*
    |--------------------------------------------------------------------------
    | Edit mode (note / statut / compétences / commentaire)
    |--------------------------------------------------------------------------
    */

    const {
        isEditMode,
        isSaving,
        editedStudentTests,
        firstInputRef,
        handleEditMode,
        handleCancelEdit,
        handleSaveEdit,
        handleMarkChange,
        handleStatusChange,
        handleSkillChange,
        handleCommentChange,
    } = useTestResultsEditor({
        test: test!,
        testId,
        students: students ?? [],
        studentTestByStudentId,
    });


    /*
    |--------------------------------------------------------------------------
    | Quick edit modal
    |--------------------------------------------------------------------------
    */

    const [modalIsOpen, setModalIsOpen] = useState(false);
    const [selectedStudentId, setSelectedStudentId] = useState<number>(0);

    const handleOpen = () => setModalIsOpen(prev => !prev);

    const handleTestEdit = (studentId: number) => {
        setSelectedStudentId(studentId);
        setModalIsOpen(true);
    };


    /*
    |--------------------------------------------------------------------------
    | Loading / errors
    |--------------------------------------------------------------------------
    */

    if (testError) return <ErrorNotice error={testError} retry={testRefetch} resource="l’évaluation" />;
    if (studentTestsError) return <ErrorNotice error={studentTestsError} retry={studentTestsRefetch} resource="les résultats" />;
    if (studentsError) return <ErrorNotice error={studentsError} retry={studentsRefetch} resource="les élèves" />;
    if (testLoading || studentTestsLoading || studentsLoading) return <Skeleton layout="results" />;


    return (
        <>
            {test && studentTests && students && (

                <>

                    <TestSummaryCard
                        test={test}
                        studentTests={studentTests}
                        numAbsent={numAbsent}
                        numUnmarked={numUnmarked}
                        numMarked={numMarked}
                        average={average ?? 0}
                        onEditTest={() => navigate(`/tests/${testId}/edit`)}
                        onGoHome={() => navigate("/")}
                    />

                    <Card className="
                        mt-3
                        p-3
                        w-full
                        text-black
                        overflow-hidden
                    ">

                        <ResultsTableToolbar
                            testId={testId}
                            studentsCount={students.length}
                            isEditMode={isEditMode}
                            isSaving={isSaving}
                            onEdit={handleEditMode}
                            onEditMobile={() => {
                                setSelectedStudentId(students[0].id);
                                handleOpen();
                            }}
                            onCancel={handleCancelEdit}
                            onSave={handleSaveEdit}
                        />

                        <ResultsTable
                            test={test}
                            students={students}
                            studentTestByStudentId={studentTestByStudentId}
                            isEditMode={isEditMode}
                            editedStudentTests={editedStudentTests}
                            firstInputRef={firstInputRef}
                            onMarkChange={handleMarkChange}
                            onStatusChange={handleStatusChange}
                            onSkillChange={handleSkillChange}
                            onCommentChange={handleCommentChange}
                            onQuickEdit={handleTestEdit}
                        />

                        <ResultsTableToolbar
                            testId={testId}
                            isEditMode={isEditMode}
                            isSaving={isSaving}
                            onEdit={handleEditMode}
                            onEditMobile={() => {
                                setSelectedStudentId(students[0].id);
                                handleOpen();
                            }}
                            onCancel={handleCancelEdit}
                            onSave={handleSaveEdit}
                        />

                    </Card>


                    {/* ================================================== */}
                    {/* QUICK EDIT MODAL                                  */}
                    {/* ================================================== */}

                    <Dialog
                        open={modalIsOpen}
                        size="xxl"
                        handler={handleOpen}
                    >

                        {selectedStudentId ? (

                            <QuickEditModal
                                handleOpen={handleOpen}
                                test={test}
                                studentTests={studentTests}
                                startingStudentId={selectedStudentId}
                                students={students}
                            />

                        ) : (

                            <div role="alert">Sélectionnez un élève pour ouvrir sa fiche de notation.</div>

                        )}

                    </Dialog>

                </>

            )}
        </>
    );
}
