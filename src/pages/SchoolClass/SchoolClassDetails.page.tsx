import { useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, ArrowsUpDownIcon } from '@heroicons/react/24/outline';
import { orderPupils, type PupilOrder } from '../../utils/listOrder';
import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { Card, IconButton, Typography } from "@material-tailwind/react";
import Wrapper from "../../components/ui/wrapper";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackButton from "../../components/ui/backButton";
import useSchoolClassesQueries from "../../hooks/schoolClass/useSchoolClassesQueries";
import useSchoolClassWithAvgQuery from "../../hooks/schoolClass/useSchoolClassQueryWithAvg";
import { PencilSquareIcon, UsersIcon } from "@heroicons/react/24/solid";
import SchoolClassCards from "../../components/ui/SchoolClassCards";

const columns = [
    ['name', 'Nom'], ['TR1', 'Moy. T1'], ['TR2', 'Moy. T2'], ['TR3', 'Moy. T3'], ['annual', 'Moy. année']
] as const;

export default function SchoolClasseDetailsPage() {

    const [order, setOrder] = useState<PupilOrder>({ key: 'name', ascending: true });
    const navigate = useNavigate();
    const formId = useParams().id;

    const {schoolClassWithAverages, schoolClassLoading, schoolClassError, schoolClassRefetch} = useSchoolClassWithAvgQuery(Number(formId));
    const { schoolClasses, schoolClassesError, schoolClassesRefetch, schoolClassesLoading } = useSchoolClassesQueries()

    return(
        <>
        {schoolClassLoading && (<Skeleton layout="results" />)}
        <ErrorNotice error={schoolClassError} retry={schoolClassRefetch} resource="la classe" />
        {schoolClassWithAverages && (
            <Wrapper extraClass="flex flex-col gap-5">
                <Card 
                    className="mt-6 py-5 text-black flex justify-between items-center"
                    style={{ backgroundColor: schoolClassWithAverages.color }}
                >
                    <div className="w-full flex gap-3 justify-between px-3 items-center">
                        <BackButton />
                        <div className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 shadow-sm">
                            <h1 className="text-black"><span style={{color: schoolClassWithAverages.color}}>•</span> {schoolClassWithAverages.name}</h1>
                            <button
                                type="button"
                                aria-label="Modifier la classe"
                                title="Modifier la classe"
                                className="rounded-full p-1 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500"
                                onClick={() => navigate(`/forms/${formId}/edit`)}
                            >
                                <PencilSquareIcon className="h-4 w-4" color="red"/>
                            </button>
                        </div>
                        <IconButton color="white" className="rounded-xl" aria-label="Ajouter des élèves" onClick={() => navigate(`/forms/${schoolClassWithAverages.id}/add-students`)}>
                            <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="35" height="35" viewBox="0 0 24 24"><path fill="#F46030" d="M15 14c-2.67 0-8 1.33-8 4v2h16v-2c0-2.67-5.33-4-8-4m-9-4V7H4v3H1v2h3v3h2v-3h3v-2m6 2a4 4 0 0 0 4-4a4 4 0 0 0-4-4a4 4 0 0 0-4 4a4 4 0 0 0 4 4"/></svg>
                        </IconButton>
                    </div>
                    <div className="bg-white rounded-xl p-1 w-[97%] md:p-3 md:w-[90%] mt-3">
                        {schoolClassWithAverages.pupils !== undefined && schoolClassWithAverages.pupils.length > 0 ? (
                            <Card className="h-full w-full overflow-x-auto">
                                <table className="w-full table-fixed text-left">
                                    <colgroup>
                                        <col className="w-[32%]" />
                                        <col span={4} className="w-[17%]" />
                                    </colgroup>
                                    <thead>
                                        <tr className="bg-test-100/10">
                                            {columns.map(([key, heading]) => {
                                                const active = order.key === key;
                                                const Icon = !active ? ArrowsUpDownIcon : order.ascending ? ArrowUpIcon : ArrowDownIcon;
                                                return (
                                                    <th key={key} scope="col" aria-sort={active ? (order.ascending ? 'ascending' : 'descending') : undefined}>
                                                        <button type="button" aria-label={heading}
                                                            onClick={() => setOrder({ key, ascending: active ? !order.ascending : key === 'name' })}
                                                            className={'flex min-h-11 w-full flex-col items-center justify-center rounded-lg text-xs md:flex-row md:gap-1 md:text-sm hover:bg-gray-100 ' +
                                                                (active ? 'bg-amber-100 font-bold text-black' : 'text-gray-700')}>
                                                            <span className="md:hidden">{heading.replace("Moy. ", "").replace("année", "Année")}</span>
                                                            <span className="hidden md:inline">{heading}</span>
                                                            <Icon className="h-4 w-4 shrink-0" />
                                                        </button>
                                                    </th>
                                                );
                                            })}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orderPupils(schoolClassWithAverages.pupils, order).map(({ lastName, firstName, id, results }, index) => {
                                            const isLast = index === schoolClassWithAverages.pupils.length - 1;
                                            const cellClasses = `py-2 px-0.5 md:px-2 text-center ${isLast ? "" : "border-b border-blue-gray-50"}`;

                                            return (
                                                <tr key={id} className="even:bg-test-200 bg-opacity-60 transition-colors hover:bg-black/5">
                                                    <td className={`${cellClasses}`}>
                                                        <Link to={`/student/${id}`}>
                                                            <Typography variant="small" color="blue-gray" className="font-normal [overflow-wrap:anywhere]">
                                                                {lastName.toUpperCase()} {firstName}
                                                            </Typography>
                                                        </Link>
                                                    </td>
                                                    {columns.map(([period]) => period !== "name" && (
                                                        <td key={period} className={cellClasses}>
                                                            <Typography variant="small" color="blue-gray" className="font-normal">
                                                                {results[period] != null ? results[period].toFixed(2).replace(".", ",") : "—"}
                                                            </Typography>
                                                        </td>
                                                    ))}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </Card>
                            ) : (
                            <p className="text-center">
                                Aucun élève
                            </p>
                        )}
                    </div>
                </Card>

                <ErrorNotice error={schoolClassesError} retry={schoolClassesRefetch} resource="les classes" />
                {schoolClassesLoading && (<Skeleton layout="cards" />)}
                {schoolClasses && (
                    <Card className="rounded-2xl shadow-md p-5">
                        <div className="flex items-center gap-2 mb-4">
                            <UsersIcon className="w-5 h-5 text-test-400" />
                            <Typography as="h2" className="text-xl font-semibold">
                                Toutes mes classes
                            </Typography>
                        </div>
                        <SchoolClassCards schoolClasses={schoolClasses || []} />
                    </Card>
                )}
                              
            </Wrapper>
        )}
    </> 
    )
}
