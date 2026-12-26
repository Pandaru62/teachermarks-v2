import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { useParams } from "react-router-dom"
import useSchoolClassQuery from "../../hooks/schoolClass/useSchoolClassQuery";
import { Stepper, Step, Card, Typography, IconButton, Button } from "@material-tailwind/react";
import { useState } from "react";
import Wrapper from "../../components/ui/wrapper";
import BackButton from "../../components/ui/backButton";
import TextAreaInput from "../../components/ui/formInput/textAreaInput";
import DefaultButton from "../../components/ui/defaultButton";
import StudentsList from "../../components/ui/studentsList";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createManyStudents } from "../../api/student";
import StudentInterface from "../../interfaces/student.interface";
import DefaultLinkButton from "../../components/ui/defaultLinkButton";
import { useToast } from "../../contexts/ToastContext";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";

export default function StudentsAddPage() {

    const formId = Number(useParams().id);
    const queryClient = useQueryClient();

    const {schoolClass, schoolClassError, schoolClassRefetch, schoolClassLoading} = useSchoolClassQuery(formId);
    
    const [activeStep, setActiveStep] = useState<number>(0);
    const [studentsArea, setStudentsArea] = useState<string>("");
    const [students, setStudents] = useState<{firstName: string, lastName: string, schoolClassId: number, hidden?: boolean}[]>([]);
    const [addedStudents, setAddedStudents] = useState<StudentInterface[] | null>(null);

    const { showToast } = useToast();
    
    const mutation = useMutation({
        mutationFn: createManyStudents,
        onSuccess: (students : StudentInterface[]) => {
            setAddedStudents(students);
            for (const queryKey of [
                ['students'], ['classStudents', formId], ['schoolClass', formId],
                ['schoolClasses'], ['student-accounts'], ['quizzes'], ['dashboard']
            ]) {
                void queryClient.invalidateQueries({ queryKey });
            }

            showToast("Les élèves ont été ajoutés", "success");
        },
        onError: async (error: unknown) => {
            showToast(await getApiErrorMessage(error), "error");
            setActiveStep(1);
        }
    });

    // Quand on clique "Continuer" à l'étape 0
    const handleParseStudents = () => {
        const parsed = studentsArea.trim().split("\n").map((line) => {
            const parts = line.trim().split(" ");
            const firstName = parts.pop() ?? "";
            const lastName = parts.join(" ");
            return { lastName, firstName, schoolClassId: formId, hidden: false };
        });
        setStudents(parsed);
        setActiveStep(1);
    };

    const handleChange = (index: number, field: "firstName" | "lastName", value: string) => {
        const updated = [...students];
        updated[index][field] = value;
        setStudents(updated);
    };

    const handleLastStep = () => {
        const visibleStudents = students.filter(
            (s) => !s.hidden && s.lastName.trim() !== "" && s.firstName.trim() !== ""
        );

        mutation.mutate({ students: visibleStudents.map((s) => ({ firstName: s.firstName, lastName: s.lastName, schoolClassId: formId })) });
        setActiveStep(2);
    };

    const handleDelete = (index: number) => {
        setStudents((prev) =>
            prev.map((s, i) =>
            i === index ? { ...s, hidden: true } : s
            )
        );
    };

    const handleAdd = () => {
        setStudents((prev) => [...prev, { firstName: "", lastName: "", schoolClassId: formId, hidden: false }])
    };
  
    return (
        <>
        <ErrorNotice error={schoolClassError} retry={schoolClassRefetch} resource="la classe" />
        {schoolClassLoading && (<Skeleton layout="form" />)}
        {schoolClass && (
            <Wrapper extraClass="flex flex-col gap-5">
                <Card 
                    className="mt-6 p-4 sm:p-5 text-black flex items-center bg-gray-50 border-t-8"
                    style={{ borderTopColor: schoolClass.color }}
                >
                    <div className="grid w-full grid-cols-[44px_minmax(0,1fr)_44px] items-center gap-2 mb-3">
                        <BackButton extraClass="!w-11 !h-11" />
                        <h1 className="text-center break-words">{schoolClass.name}</h1>
                    </div>
                    <Typography as="p" className="text-xl font-semibold">Ajouter des élèves</Typography>
                    <Stepper
                        activeStep={activeStep}
                        className="my-5"
                    >
                        <Step onClick={() => activeStep < 2 && setActiveStep(0)}>1</Step>
                        <Step onClick={() => activeStep ==1 && setActiveStep(1)}>2</Step>
                        <Step onClick={() => activeStep > 1 && setActiveStep(2)}>3</Step>
                    </Stepper>
                    
                    {activeStep === 0 && (
                        <div className="w-full lg:w-1/2 flex flex-col gap-3 items-stretch">
                            <TextAreaInput
                                label="Collez ici les noms de vos élèves"
                                name="students"
                                rows={15}
                                value={studentsArea}
                                placeholder="NOM prénom (passez une ligne pour chaque élève)"
                                onChange={(e) => setStudentsArea(e.target.value)}
                            />
                            <DefaultButton
                                height={75}
                                label="Continuer" background="!bg-[#076a87]" extraClass="!text-white min-h-14"
                                type="button"
                                onClick={() => handleParseStudents()}
                            />
                        </div>
                    )}

                    {activeStep === 1 && (
                        <div className="w-full max-w-xl">
                            <p className="mb-3 bg-white text-center rounded-xl max-w-full mx-auto px-3">{students.filter((s) => s.hidden === false).length} élève(s) vont être ajouté(s) à la classe</p>
                            {students?.map((student, index) => {
                                if (student.hidden) return null;

                                return (
                                <div key={index} className="flex flex-col">
                                    {index === 0 && (
                                        <div className="grid grid-cols-3">
                                            <span></span>
                                            <span>Nom</span>
                                            <span>Prénom</span>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-7 gap-2 mb-2">
                                        <div className="flex justify-center">
                                            <IconButton size="sm" color="white" className="col-span-1 rounded-xl" onClick={() => handleDelete(index)}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><path fill="red" d="M10 20a10 10 0 1 1 0-20a10 10 0 0 1 0 20m0-2a8 8 0 1 0 0-16a8 8 0 0 0 0 16m5-9v2H5V9z"/></svg>
                                            </IconButton>
                                        </div>
                                        <input
                                            type="text"
                                            defaultValue={student.lastName}
                                            placeholder="Nom"
                                            onChange={(e) => handleChange(index, "lastName", e.target.value)}
                                            className="border p-1 rounded col-span-3"
                                        />
                                        <input
                                            type="text"
                                            defaultValue={student.firstName}
                                            placeholder="Prénom"
                                            className="border p-1 rounded col-span-3"
                                            onChange={(e) => handleChange(index, "firstName", e.target.value)}
                                        />
                                    </div>
                                </div>
                                );
                            })}
                            <Button className="w-full mb-3 flex items-center justify-center gap-3" color="white" onClick={() => handleAdd()}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" viewBox="0 0 50 50"><path fill="green" d="M25 42c-9.4 0-17-7.6-17-17S15.6 8 25 8s17 7.6 17 17s-7.6 17-17 17m0-32c-8.3 0-15 6.7-15 15s6.7 15 15 15s15-6.7 15-15s-6.7-15-15-15"/><path fill="green" d="M16 24h18v2H16z"/><path fill="green" d="M24 16h2v18h-2z"/></svg> 
                                <span className="text-green-600">Ajouter un élève</span>
                            </Button>
                            <DefaultButton
                                height={75}
                                label="Continuer" background="!bg-[#076a87]" extraClass="!text-white min-h-14"
                                type="button"
                                onClick={() => handleLastStep()}
                            />
                        </div>

                    )}

                    {activeStep === 2 && (
                        <div>
                            <div>
                                {mutation.isPending ? ('Ajout des élèves en cours...') : (
                                <>
                                    {mutation.isSuccess && (
                                        <>
                                            <div className="bg-white rounded-xl p-5 my-3">
                                                <StudentsList students={addedStudents ?? []} />
                                            </div>
                                            <DefaultLinkButton
                                                label="Mes classes"
                                                to="/forms"
                                            />
                                        </>
                                    )}
                                </>
                                )}
                            </div>
                            
                        </div>
                    )}        
                    
                </Card>
 
            </Wrapper>
        )}
        </>
    )
}

