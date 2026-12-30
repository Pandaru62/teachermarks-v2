import { useCurrentTrimester } from '../../hooks/profile/useCurrentTrimester';
import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { QuizHistory } from '../../Quiz';
import { useAuthStore } from '../../hooks/useAuthStore';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Wrapper from '../../components/ui/wrapper';
import useStudentQuery from '../../hooks/student/useStudentQuery';
import {
  Card,
  IconButton,
  Typography,
  Button,
  Chip,
  Select,
  Option,
  Drawer,
  Tooltip
} from '@material-tailwind/react';
import BackButton from '../../components/ui/backButton';
import useStudentTestsByStudentIdQuery from '../../hooks/studentTest/useStudentTestsByStudentIdQuery';
import { annualAverage, applyAverageSkillLevel, getRetainedBonuses } from '../../utils/calculations/average.function';
import SkillBubble, { skillColor } from '../../components/ui/skill/skillBubble';
import { useEffect, useState } from 'react';
import { SkillLevelEnum } from '../../interfaces/student-test.interface';
import DateOrder from '../../components/ui/DateOrder';
import { byDate } from '../../utils/listOrder';
import { TrimesterEnum } from '../../interfaces/test.interface';
import ResultCharts from '../../components/ui/DiagramModal';
import { PDFDownloadLink } from '@react-pdf/renderer';
import StudentReportPdf from '../../components/studentReport/studentReportPdf';
import ReportModal from '../../components/ui/ReportModal';
import useStudentsByClassQuery from '../../hooks/student/useStudentsByClassQuery';
import StudentInterface from '../../interfaces/student.interface';
import useTestsByClassQuery from '../../hooks/test/useTestsByClassQuery';
import useSkillsQuery from '../../hooks/skill/useSkillsQuery';
import { ChatBubbleLeftIcon } from '@heroicons/react/24/solid';

export default function StudentDetailsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const suffix = params.get('vue') === 'qcm' ? '?vue=qcm' : '';
  const studentId = Number(useParams().id);
  const { student, studentError, studentRefetch, studentLoading, studentReports } = useStudentQuery(studentId);
  const [classId, setClassId] = useState<number | null>(null);
  const { allTestsByClass } = useTestsByClassQuery(classId, { enabled: !!classId });
  const { students } = useStudentsByClassQuery(classId, { enabled: !!classId });
  const { skills } = useSkillsQuery();
  const [nextStudent, setNextStudent] = useState<StudentInterface | null>(null);
  const [previousStudent, setPreviousStudent] = useState<StudentInterface | null>(null);

  useEffect(() => {
    if (student && student.classes.length > 0) {
      setClassId(student.classes[0].id);
    }
  }, [student]);

  useEffect(() => {
    if (students && students.length > 0) {
      const currentIndex = students.findIndex((s) => s.id === studentId);
      setPreviousStudent(
        currentIndex === 0
          ? students[students.length - 1]
          : students[(currentIndex - 1) % students.length]
      );
      setNextStudent(students[(currentIndex + 1) % students.length]);
    }
  }, [students, studentId]);

  return (
    <Wrapper>
      {studentLoading && <Skeleton layout="results" />}
      <ErrorNotice error={studentError} retry={studentRefetch} resource="la fiche de l’élève" />
      {student && (
        <>
          <Card className={`mt-6 py-5 bg-test-200 text-black flex p-5`}>
            <div className="flex justify-between gap-5">
              <BackButton />

              <div className="flex gap-2 items-center">
                <h3 className="text-black text-center bg-white p-2 rounded-xl">
                  {student.lastName} {student.firstName}
                </h3>
              </div>
              <IconButton
                color="white"
                className={`rounded-xl`}
                onClick={() => navigate(`/student/${studentId}/edit`)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                  aria-label="Modifier l’élève"
                >
                  <g
                    fill="none"
                    stroke="#F46030"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  >
                    <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"></path>
                  </g>
                </svg>
              </IconButton>
            </div>
            {previousStudent && nextStudent && (
              <div className="grid grid-cols-3 items-center w-full mt-4 gap-3">
                <Button
                  color="white"
                  className="rounded-full text-left w-fit"
                  onClick={() => navigate('/student/' + previousStudent.id + suffix)}
                >
                  ←{' '}
                  <span className="hidden lg:inline">
                    {previousStudent.lastName + ' ' + previousStudent.firstName[0] + '.'}
                  </span>
                </Button>
                <Button
                  color="black"
                  className="rounded-lg w-fit ms-auto me-auto"
                  onClick={() => navigate('/forms/' + student.classes[0].id)}
                >
                  {student.classes[0].name}
                </Button>
                <Button
                  color="white"
                  className="rounded-full text-right w-fit ms-auto"
                  onClick={() => navigate('/student/' + nextStudent.id + suffix)}
                >
                  <span className="hidden lg:inline">
                    {nextStudent.lastName + ' ' + nextStudent.firstName[0] + '.'}
                  </span>{' '}
                  →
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
                    <Option
                      key={s.id}
                      value={s.id.toString()}
                      onClick={() => navigate('/student/' + s.id + suffix)}
                    >
                      {s.lastName + ' ' + s.firstName}
                    </Option>
                  ))}
                </Select>
              </div>
            )}
          </Card>
          <Results key={studentId} teacher={{ student, studentReports, allTestsByClass, skills }} />
        </>
      )}
    </Wrapper>
  );
}

export function StudentResults() {
  return (
    <Wrapper extraClass="my-8 !max-w-[760px] !px-3 text-[#21364b]">
      <h1 className="font-bold">Mes résultats</h1>
      <Results />
    </Wrapper>
  );
}

type TeacherView = {
  student: StudentInterface;
  studentReports: ReturnType<typeof useStudentQuery>['studentReports'];
  allTestsByClass: ReturnType<typeof useTestsByClassQuery>['allTestsByClass'];
  skills: ReturnType<typeof useSkillsQuery>['skills'];
};
function Results({ teacher }: { teacher?: TeacherView }) {
  const [params, setParams] = useSearchParams();
  const quiz = teacher ? params.get('vue') === 'qcm' : params.get('vue') !== 'evaluations';
  return (
    <>
      <div
        className="mt-4 flex rounded-xl bg-white p-1 shadow-sm"
        role="group"
        aria-label="Type de résultats"
      >
        {['Évaluations', 'QCM'].map((name, i) => {
          const active = quiz === (i === 1);
          return (
            <button
              key={name}
              aria-pressed={active}
              onClick={() => setParams({ vue: i ? 'qcm' : 'evaluations' }, { replace: true })}
              className={
                'flex-1 rounded-lg py-3 uppercase text-sm font-bold ' +
                (active ? 'bg-[#076a87] text-white' : 'text-[#076a87] hover:bg-gray-100')
              }
            >
              {name}
            </button>
          );
        })}
      </div>
      {quiz ? <QuizHistory studentId={teacher?.student.id} /> : <Evaluations teacher={teacher} />}
    </>
  );
}
function Evaluations({ teacher }: { teacher?: TeacherView }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const student = teacher?.student ?? {
    firstName: user?.firstname ?? '',
    lastName: user?.lastname ?? ''
  };
  const studentReports = teacher?.studentReports;
  const studentId = teacher?.student.id;
  const { currentTrimester, isLoading: loadingPeriod } = useCurrentTrimester();
  const [period, setPeriod] = useState<TrimesterEnum | 'ANNUAL'>();
  const [oldestFirst, setOldestFirst] = useState(false);
  const [trimesterFilters, setTrimesterFilters] = useState<TrimesterEnum[]>([
    TrimesterEnum.TR1,
    TrimesterEnum.TR2,
    TrimesterEnum.TR3
  ]);
  const {
    studentTests,
    studentTestsError, studentTestsRefetch,
    studentTestsLoading,
    average,
    uniqueSkills,
    averageSkills
  } = useStudentTestsByStudentIdQuery(studentId);
  const [openReportDrawer, setOpenReportDrawer] = useState<boolean>(false);

  const handleReportDrawer = () => {
    setOpenReportDrawer(!openReportDrawer);
  };

  const handleTrimesterFilters = (trimester: TrimesterEnum) => {
    if (trimesterFilters.includes(trimester)) {
      setTrimesterFilters(
        trimesterFilters.filter((trimesterFilter) => trimesterFilter !== trimester)
      );
    } else {
      setTrimesterFilters([...trimesterFilters, trimester]);
    }
  };

  if (studentTestsLoading || loadingPeriod) return <Skeleton layout="results" />;
  if (studentTestsError || !studentTests) return <ErrorNotice error={studentTestsError ?? true} retry={studentTestsRefetch} resource="les résultats" />;
  const periods = average.filter(av =>
    av.trimester === currentTrimester || av.trimester === 'ANNUAL' || av.trimester === TrimesterEnum.TR1 || Number.isFinite(av.average)
  );
  const selected = periods.find(av => av.trimester === (period ?? currentTrimester ?? 'ANNUAL')) ?? periods[0];
  const periodSkills = uniqueSkills.map((skill, i) => ({
    ...skill,
    avg: selected.trimester === 'ANNUAL'
      ? annualAverage(averageSkills.map(term => term.skills[i].result))
      : averageSkills.find(term => term.trimester === selected.trimester)!.skills[i].result
  }));
  const skills = teacher?.skills ?? uniqueSkills;
  const retained = getRetainedBonuses(studentTests);
  const filteredTests = (teacher?.allTestsByClass ?? studentTests.map((st) => st.test)).filter(
    (t) => trimesterFilters.includes(t.trimester)
  ).sort(byDate(oldestFirst));
  return (
    <>
      <Card className="mt-3 bg-test-200 text-black px-4 pb-5">
        {studentTests.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
            <div className="min-w-0 bg-white rounded-xl p-4">
              <Typography as="h3" className="font-logo text-center tracking-wide">
                Résultats
              </Typography>
              <div>
                <div className="flex flex-col justify-center">
                  <div role="group" aria-label="Période des résultats" className="mt-3 flex rounded-lg bg-gray-100 p-1">
                    {periods.map(({ trimester }) => (
                      <button
                        type="button"
                        key={trimester}
                        aria-pressed={selected.trimester === trimester}
                        onClick={() => setPeriod(trimester)}
                        className={'flex-1 rounded-md py-2 text-sm font-bold ' +
                          (selected.trimester === trimester ? 'bg-[#076a87] text-white shadow-sm' : 'text-gray-700')}
                      >
                        {trimester === 'ANNUAL' ? 'Annuel' : trimester}
                      </button>
                    ))}
                  </div>
                  <div aria-live="polite" className="mt-4 text-center text-[#076a87]">
                    {Number.isFinite(selected.average) ? (
                      <><strong className="text-3xl">{selected.average.toFixed(2).replace('.', ',')}</strong> / 20</>
                    ) : 'Aucune moyenne disponible'}
                  </div>
                  <ul className="mt-4 space-y-3">
                    {periodSkills.map((sk) => {
                      const rated = Number.isFinite(sk.avg);
                      const level = rated ? applyAverageSkillLevel(sk.avg) : SkillLevelEnum.NN;
                      return (
                        <li key={sk.id} className="flex items-center gap-2">
                          <SkillBubble letter={sk.abbr} level={level} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="break-words min-w-0">{sk.name}</span>
                              <strong className="shrink-0">
                                {rated
                                  ? sk.avg.toFixed(2).replace('.', ',') + ' / 4'
                                  : 'Non évalué'}
                              </strong>
                            </div>
                            {rated && (
                              <div
                                role="meter"
                                aria-label={sk.name}
                                aria-valuemin={0}
                                aria-valuemax={4}
                                aria-valuenow={sk.avg}
                                className="mt-1 h-2 rounded-full bg-gray-200 overflow-hidden"
                              >
                                <div
                                  className={'h-full rounded-full ' + skillColor(level)}
                                  style={{ width: sk.avg * 25 + '%' }}
                                />
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div className="mt-4">
                  {teacher && studentReports && (
                    <PDFDownloadLink
                      document={
                        <StudentReportPdf
                          tests={studentTests}
                          student={teacher.student}
                          uniqueSkills={uniqueSkills}
                          averages={average}
                          reports={studentReports}
                        />
                      }
                      fileName={`${student.lastName}_${student.firstName}.pdf`}
                    >
                      <Button className="w-full flex items-center gap-2">
                        <svg
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          width={24}
                          height={24}
                          viewBox="0 0 24 24"
                        >
                          <g fill="none" fillRule="evenodd">
                            <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                            <path
                              fill="currentColor"
                              d="M13.586 2a2 2 0 0 1 1.284.467l.13.119L19.414 7a2 2 0 0 1 .578 1.238l.008.176V20a2 2 0 0 1-1.85 1.995L18 22H6a2 2 0 0 1-1.995-1.85L4 20V4a2 2 0 0 1 1.85-1.995L6 2zM12 4H6v16h12V10h-4.5a1.5 1.5 0 0 1-1.493-1.356L12 8.5zm.988 7.848a6.22 6.22 0 0 0 2.235 3.872c.887.717.076 2.121-.988 1.712a6.22 6.22 0 0 0-4.47 0c-1.065.41-1.876-.995-.989-1.712a6.22 6.22 0 0 0 2.235-3.872c.178-1.127 1.8-1.126 1.977 0m-.99 2.304l-.688 1.196h1.38zM14 4.414V8h3.586z"
                            ></path>
                          </g>
                        </svg>
                        <span>Export PDF</span>
                      </Button>
                    </PDFDownloadLink>
                  )}
                </div>
              </div>
            </div>
            <div className="w-full min-w-0 bg-white rounded-xl p-4 flex flex-col gap-3">
              <Typography as="h3" className="font-logo text-center tracking-wide">
                Diagramme
              </Typography>
              <ResultCharts skills={averageSkills} tests={studentTests} />
            </div>
          </div>
        ) : (
          <div className="mt-5 bg-white rounded-xl p-3 flex items-center justify-center">
            <span>Aucune évaluation pour le moment.</span>
          </div>
        )}
      </Card>

      <Card className="mt-3 p-3 w-full min-w-0 text-black">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-2">Évaluations</h3>
          <div role="group" aria-label="Trimestres affichés" className="flex gap-1">
            {Object.values(TrimesterEnum).map(trimester => (
              <button type="button" key={trimester} aria-pressed={trimesterFilters.includes(trimester)}
                onClick={() => handleTrimesterFilters(trimester)}
                className={'min-h-10 rounded-lg px-2 text-sm font-bold ' +
                  (trimesterFilters.includes(trimester) ? 'bg-[#076a87] text-white' : 'bg-gray-100 text-gray-700')}>
                {trimester}
              </button>
            ))}
          </div>
          <DateOrder oldestFirst={oldestFirst} onChange={setOldestFirst} />
          {teacher && (
            <Button onClick={handleReportDrawer} className="flex items-center gap-2 ms-auto mt-2">
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                width={24}
                height={24}
                viewBox="0 0 32 32"
              >
                <path fill="currentColor" d="M10 18h8v2h-8zm0-5h12v2H10zm0 10h5v2h-5z"></path>
                <path
                  fill="currentColor"
                  d="M25 5h-3V4a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v1H7a2 2 0 0 0-2 2v21a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2M12 4h8v4h-8Zm13 24H7V7h3v3h12V7h3Z"
                ></path>
              </svg>
              <span className="hidden lg:inline">Mode édition Bulletin</span>
            </Button>
          )}
        </div>
        <hr className="my-3" />
        {!filteredTests.length && <p className="text-sm text-gray-700">Aucune évaluation pour cette sélection.</p>}
        {filteredTests.some(test => test.isBonus) && (
          <div className="mb-2 flex flex-wrap items-center gap-3 rounded-lg bg-amber-50 p-3 text-sm text-gray-900">
            <p>
              <strong>Bonus</strong> · Les notes entre parenthèses et les compétences estompées
              ne comptent pas dans la moyenne du trimestre concerné.
            </p>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="block w-full text-left md:table md:table-auto">
            <thead className="hidden">
              <tr>
                <th>Evaluation</th>
                <th>Note</th>
                <th>Compétences évaluées</th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-gray-200 md:table-row-group">
              {filteredTests.map((test) => {
                const studentTest = studentTests.find((st) => st.test.id === test.id);
                const bonus = studentTest?.test.isBonus && !studentTest.isAbsent && !studentTest.isUnmarked;
                const bonusMark = bonus && studentTest.mark != null;
                const excluded = bonusMark && !retained.marks.has(studentTest.id);
                return (
                  <tr
                    key={test.id}
                    onClick={teacher ? () => navigate(`/tests/${test.id}`) : undefined}
                    className={
                      'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-3 md:table-row ' +
                      (teacher ? 'hover:bg-test-200 hover:bg-opacity-30 cursor-pointer' : '')
                    }
                  >
                    <td className="break-words md:py-2 md:pr-3">
                      <time className="mb-1 block text-xs text-gray-700">{new Date(test.date).toLocaleDateString('fr-FR')}</time>
                      <Chip value={test.trimester} size="sm" className="inline me-2" />
                      <span className="whitespace-normal align-middle [overflow-wrap:anywhere]">
                        {test.name} {test.isBonus && <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-900">Bonus</span>}
                      </span>
                    </td>
                    <td className="md:px-2">
                      <div className="flex items-center justify-center gap-2">
                        <span className={excluded ? 'whitespace-nowrap text-gray-600' : 'whitespace-nowrap font-semibold'}>
                          {bonusMark && (
                            <span className="sr-only">{excluded ? 'Note bonus non retenue ' : 'Note bonus retenue '}</span>
                          )}
                          {excluded && '('}
                          {studentTest?.isAbsent
                            ? 'Abs.'
                            : studentTest?.isUnmarked
                              ? 'Non noté'
                              : (studentTest?.mark ?? '—')}
                          {studentTest?.mark != null && !studentTest.isAbsent && !studentTest.isUnmarked && (
                            <span className="text-xs">/{test.scale}</span>
                          )}
                          {excluded && ')'}
                        </span>
                        {/* COMMENT */}
                        {studentTest?.comment && (
                          <Tooltip content={studentTest.comment}>
                            <ChatBubbleLeftIcon
                              color="orange"
                              className="
                                                        w-5
                                                        h-5
                                                    "
                            />
                          </Tooltip>
                        )}
                      </div>
                    </td>
                    <td className="col-span-2">
                      <div className="flex flex-wrap gap-1 md:justify-end">
                        {skills.map((skill) => {
                          const entry = studentTest?.studenttesthasskill.find(
                            (st) => st.skill.id === skill.id
                          );
                          const bonusSkill = bonus && entry && entry.level !== SkillLevelEnum.NN && entry.level !== SkillLevelEnum.ABS;
                          const ignored = bonusSkill && !retained.skills.get(skill.id)?.has(studentTest.id);
                          const label = bonusSkill
                            ? skill.name + ' · ' + entry.level.slice(3) + '/4 · ' + (ignored ? 'Bonus non retenu' : 'Bonus retenu')
                            : skill.name;
                          return (
                            <span key={skill.id} title={label} role="img" aria-label={label}
                              className={ignored ? 'opacity-40' : undefined}>
                              <SkillBubble
                                bubbleSize={9}
                                textSize="lg"
                                letter={entry?.skill.abbreviation ?? 'X'}
                                level={entry?.level ?? SkillLevelEnum.NN}
                              />
                            </span>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {teacher && studentReports && (
        <Drawer
          open={openReportDrawer}
          onClose={handleReportDrawer}
          overlayProps={{ className: 'hidden' }}
          placement="top"
        >
          <ReportModal currentTrimester={currentTrimester} reports={studentReports} student={teacher.student} />
        </Drawer>
      )}
    </>
  );
}
