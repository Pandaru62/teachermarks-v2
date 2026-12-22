import { useNavigate, useParams } from "react-router-dom";
import Wrapper from "../../components/ui/wrapper";
import useStudentQuery from "../../hooks/student/useStudentQuery";
import { Card, IconButton, Typography, Button, Chip, List, Dialog, Select, Option, Drawer, Tooltip } from "@material-tailwind/react";
import BackButton from "../../components/ui/backButton";
import useStudentTestsByStudentIdQuery from "../../hooks/studentTest/useStudentTestsByStudentIdQuery";
import { getAverageSkillById } from "../../utils/calculations/average.function";
import SkillBubble from "../../components/ui/skill/skillBubble";
import { useEffect, useState } from "react";
import { SkillLevelEnum } from "../../interfaces/student-test.interface";
import CheckBoxListItem from "../../components/ui/formInput/checkboxListItem";
import TestInterface, { TrimesterEnum } from "../../interfaces/test.interface";
import DiagramModal from "../../components/ui/DiagramModal";
import { PDFDownloadLink } from '@react-pdf/renderer';
import StudentReportPdf from "../../components/studentReport/studentReportPdf";
import ReportModal from "../../components/ui/ReportModal";
import useStudentsByClassQuery from "../../hooks/student/useStudentsByClassQuery";
import StudentInterface from "../../interfaces/student.interface";
import useTestsByClassQuery from "../../hooks/test/useTestsByClassQuery";
import useSkillsQuery from "../../hooks/skill/useSkillsQuery";
import { ChatBubbleLeftIcon } from "@heroicons/react/24/solid";

export default function StudentDetailsPage() {

    const navigate = useNavigate();
    const studentId = Number(useParams().id);
    const {student, studentError,studentLoading, studentReports} = useStudentQuery(studentId);
    const [classId, setClassId] = useState<number | null>(null)
    const {allTestsByClass} = useTestsByClassQuery(classId, {enabled: !!classId});
    const { students } = useStudentsByClassQuery(classId, {enabled: !!classId});
    const { skills } = useSkillsQuery();
    const [trimesterFilters, setTrimesterFilters] = useState<TrimesterEnum[]>([TrimesterEnum.TR1, TrimesterEnum.TR2, TrimesterEnum.TR3])
    const {studentTests, studentTestsError, studentTestsLoading, average, uniqueSkills, averageSkills} = useStudentTestsByStudentIdQuery(studentId);
    const [filteredTests, setFilteredTests] = useState<TestInterface[]>(allTestsByClass ?? []);
    const [diagramModal, setDiagramModal] = useState<boolean>(false);
    const [openReportDrawer, setOpenReportDrawer] = useState<boolean>(false);
    const [nextStudent, setNextStudent] = useState<StudentInterface | null>(null);
    const [previousStudent, setPreviousStudent] = useState<StudentInterface | null>(null);

    useEffect(() => {
        if (student && student.classes.length > 0) {
            setClassId(student.classes[0].id);
        }
    }, [student]);

    useEffect(() => {
        if(students && students.length > 0) {
            const currentIndex = students.findIndex(s => s.id === studentId);
            setPreviousStudent(currentIndex === 0 ? students[students.length - 1] : students[(currentIndex - 1) % students.length])
            setNextStudent(students[(currentIndex + 1) % students.length])
        }
    }, [students, studentId])

    const handleDiagramModal = () => {
        setDiagramModal(!diagramModal);
    }

    const handleReportDrawer = () => {
        setOpenReportDrawer(!openReportDrawer);
    }

    const handleTrimesterFilters = (trimester : TrimesterEnum) => {
        if (trimesterFilters.includes(trimester)) {
            setTrimesterFilters(trimesterFilters.filter((trimesterFilter) => trimesterFilter !== trimester))
        } else {
            setTrimesterFilters([...trimesterFilters, trimester])
        }
    }

    useEffect(() => {
        if (!allTestsByClass) return;

        let filtered = [...allTestsByClass];

            filtered = filtered.filter(test =>
            trimesterFilters.includes(test.trimester)
            );
        
        setFilteredTests(filtered);
    }, [trimesterFilters, allTestsByClass]);

    return (
       <Wrapper>
            {(studentLoading || studentTestsLoading) && (<div>Chargement en cours.</div>)}
            {(studentError || studentTestsError) && (<div>Une erreur s'est produite.</div>)}
            {student && studentTests && (
            <>
                <Card className={`mt-6 py-5 bg-test-200 text-black flex p-5`}>
                    <div className="flex justify-between gap-5">
                        <BackButton/>
    
                        <div className="flex gap-2 items-center">
                            <h3 className="text-black text-center bg-white p-2 rounded-xl">{student.lastName} {student.firstName}</h3>
                        </div>
                        <IconButton color="white" className={`rounded-xl`} onClick={() => navigate(`/student/${studentId}/edit`)}>
                            <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24" aria-label="Modifier l’élève"><g fill="none" stroke="#F46030" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path></g></svg>
                        </IconButton>
                    </div>
                    {previousStudent && nextStudent &&(
                    <div className="grid grid-cols-3 items-center w-full mt-4 gap-3">
                        <Button color="white" className="rounded-full text-left w-fit" onClick={() => navigate("/student/" + previousStudent.id)}>
                            ← <span className="hidden lg:inline">{previousStudent.lastName + " " + previousStudent.firstName[0] + "."}</span>
                        </Button>
                        <Button color="black" className="rounded-lg w-fit ms-auto me-auto" onClick={() => navigate("/forms/" + student.classes[0].id)}>
                            {student.classes[0].name}
                        </Button>
                        <Button color="white" className="rounded-full text-right w-fit ms-auto" onClick={() => navigate("/student/" + nextStudent.id)}>
                            <span className="hidden lg:inline">{nextStudent.lastName + " " + nextStudent.firstName[0] + "."}</span> →
                        </Button>
                    </div>
                        )}
                    {students && students.length > 1 && (
                    <div className="w-full lg:w-1/2 mt-3 ms-auto me-auto">
                        <Select 
                            className="rounded-md bg-white text-black !text-center text-lg" 
                            label={`Aller vers un autre élève de ${student.classes[0]?.name}`}
                        >
                            {students.map((s) => (
                            <Option key={s.id} value={s.id.toString()} onClick={() => navigate("/student/" + s.id)}>
                                {s.lastName + " " + s.firstName}
                            </Option>
                            ))}
                        </Select>
                    </div>
                    )}
                    {skills && studentTests.length > 0 ? (
                    <div className="flex flex-col lg:flex-row lg:gap-3">
                        <div className="mt-5 bg-white rounded-xl p-3 flex-row items-center justify-between">
                            <Typography as="h3" className="font-logo text-center tracking-wide">Résultats</Typography>
                            <div>
                                <div className="flex flex-col justify-center">
                                    {average.map(av => {
                                        if(av.average !== 0) {
                                           return(
                                        <div key={av.trimester}>
                                            <span className="font-semibold">{av.trimester === 'ANNUAL' ? 'Année' : av.trimester}</span> : {average[3].average.toFixed(2)} / 20
                                        </div>
                                        )}})}
                                <hr className="my-3" />
                                    <ul>
                                        {uniqueSkills.map((sk) => (
                                            <li key={sk.id} className="flex gap-2 items-center">
                                                <SkillBubble 
                                                    letter={sk.abbr}
                                                    level={getAverageSkillById(studentTests, sk.id).level}
                                                />
                                                <span className="font-semibold">{sk.name}</span> : {Number.isNaN(sk.avg) ? "Non évalué" : sk.avg.toFixed(1) + "/4"}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <hr className="my-3" />
                                <div className="w-full grid grid-cols-2 gap-3 items-center">
                                    {studentReports && (
                                        <PDFDownloadLink 
                                            document={<StudentReportPdf
                                            tests={studentTests} 
                                            student={student} 
                                            uniqueSkills={uniqueSkills}
                                            averages={average}
                                            reports={studentReports}
                                        />} 
                                    fileName={`${student.lastName}_${student.firstName}.pdf`}
                                    >
                                        <Button className="w-full flex items-center gap-2">
                                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24"><g fill="none" fillRule="evenodd"><path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path><path fill="currentColor" d="M13.586 2a2 2 0 0 1 1.284.467l.13.119L19.414 7a2 2 0 0 1 .578 1.238l.008.176V20a2 2 0 0 1-1.85 1.995L18 22H6a2 2 0 0 1-1.995-1.85L4 20V4a2 2 0 0 1 1.85-1.995L6 2zM12 4H6v16h12V10h-4.5a1.5 1.5 0 0 1-1.493-1.356L12 8.5zm.988 7.848a6.22 6.22 0 0 0 2.235 3.872c.887.717.076 2.121-.988 1.712a6.22 6.22 0 0 0-4.47 0c-1.065.41-1.876-.995-.989-1.712a6.22 6.22 0 0 0 2.235-3.872c.178-1.127 1.8-1.126 1.977 0m-.99 2.304l-.688 1.196h1.38zM14 4.414V8h3.586z"></path></g></svg>
                                            <span>Export PDF</span>
                                        </Button>
                                    </PDFDownloadLink>
                                    )}
                                    {/* <Button onClick={handleReportDrawer} className="w-full flex items-center gap-2">
                                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 32 32"><path fill="currentColor" d="M10 18h8v2h-8zm0-5h12v2H10zm0 10h5v2h-5z"></path><path fill="currentColor" d="M25 5h-3V4a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v1H7a2 2 0 0 0-2 2v21a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2M12 4h8v4h-8Zm13 24H7V7h3v3h12V7h3Z"></path></svg>
                                        <span>Appréciations</span>
                                    </Button> */}
                                </div>
                            </div>
                            
                        </div>
                        <div className="hidden md:flex mt-5 bg-white rounded-xl p-3 flex-col w-2/3">
                            <Typography as="h3" className="font-logo text-center tracking-wide">Diagramme</Typography>
                            <DiagramModal 
                                handleOpen={handleDiagramModal}
                                student={student}
                                averageSkills={averageSkills}
                                isModal={false}
                            />
                        </div>
                    </div>
                    ) : (
                    <div className="mt-5 bg-white rounded-xl p-3 flex items-center justify-center">  
                        <span>Cet élève n'a pas encore été évalué.</span>
                    </div>
                    )}
                </Card>
        
                
                <Card className="mt-3 p-3 h-full w-full overflow-scroll text-black">
                    <div className="flex flex-col lg:flex-row">
                        <h3 className="flex items-center">Évaluations</h3>
                        <List className="flex-row justify-center items-center">
                            { Object.values(TrimesterEnum).map(trimester =>
                            (<CheckBoxListItem 
                                key={trimester}
                                onClick={() => handleTrimesterFilters(trimester)}
                                checked={trimesterFilters.includes(trimester)}
                                id={trimester}
                                label={trimester}
                            />))}
                        </List>
                        <Button onClick={handleReportDrawer} className="flex items-center gap-2 ms-auto mt-2">
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 32 32"><path fill="currentColor" d="M10 18h8v2h-8zm0-5h12v2H10zm0 10h5v2h-5z"></path><path fill="currentColor" d="M25 5h-3V4a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v1H7a2 2 0 0 0-2 2v21a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2M12 4h8v4h-8Zm13 24H7V7h3v3h12V7h3Z"></path></svg>
                            <span className="hidden lg:inline">Mode édition Bulletin</span>
                        </Button>
                    </div>
                    <hr className="my-3" />
                    <table className="w-full min-w-max table-auto text-left">
                        <thead className="hidden">
                            <tr>
                                <th rowSpan={2}>Evaluation</th>
                                <th rowSpan={2}>Note</th>
                                <th colSpan={skills?.length}>Compétences évaluées</th>
                            </tr>
                            <tr>
                                {skills?.map(skill => (
                                    <th key={skill.id}>{skill.name}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="py-3">
                            {filteredTests.map((test) => {
                                const studentTest = studentTests.find(st => st.test.id === test.id);
                                return (
                                    <tr
                                        key={test.id}
                                        onClick={() => navigate(`/tests/${test.id}`)}
                                        className="hover:bg-test-200 hover:bg-opacity-30 cursor-pointer"
                                    >
                                        <td className="ps-2 ">
                                            <Chip value={test.trimester} size="sm" className="inline me-2" />
                                            <span className="lg:hidden">{test.name.length > 5 ? (test.name).split("", 5) : test.name}</span>
                                            <span className="hidden lg:inline">{test.name}</span>
                                        </td>
                                        <td>
                                            <div className="flex items-center justify-center gap-2">
                                                <span className="font-semibold">{studentTest?.mark ?? 'x'}</span>
                                                <span className="text-xs">/{test.scale}</span>
                                                {/* COMMENT */}
                                                {studentTest?.comment && (
                                                <Tooltip content={studentTest.comment}>
                                                    <ChatBubbleLeftIcon color="orange" className="
                                                        w-5
                                                        h-5
                                                    " />
                                                </Tooltip>
                                                )}
                                            </div>
                                        </td>
                                        {skills?.map(skill => (
                                        <td key={skill.id}>
                                            <SkillBubble 
                                                bubbleSize={9}
                                                textSize="lg"
                                                letter={studentTest?.studenttesthasskill.find((sths => sths.skill.id === skill.id))?.skill.abbreviation ?? "X"}
                                                level={studentTest?.studenttesthasskill.find((sths => sths.skill.id === skill.id))?.level ?? SkillLevelEnum.NN}
                                            />
                                        </td>
                                        ))}
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </Card>


                <Dialog open={diagramModal} handler={handleDiagramModal}>
                    <DiagramModal 
                        handleOpen={handleDiagramModal}
                        student={student}
                        averageSkills={averageSkills}
                    />
                </Dialog>


                {studentReports && (
                <Drawer 
                    open={openReportDrawer} 
                    onClose={handleReportDrawer}
                    overlayProps={{ className: "hidden" }}
                    placement="top"
                >
                    <ReportModal 
                        reports={studentReports}
                        student={student}
                    />
                </Drawer>
                )}
            </>
            )}
       </Wrapper>
    )


}