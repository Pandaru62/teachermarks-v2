import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { Link, useNavigate } from "react-router-dom";
import useAllTestsQuery from "../../hooks/test/useAllTestsQuery"
import { Button, Card, CardBody, Chip, Dialog, DialogBody, DialogFooter, DialogHeader, List, Menu, MenuHandler, MenuItem, MenuList, Typography } from "@material-tailwind/react";
import BackButton from "../../components/ui/backButton";
import TestFilterSection from "../../components/ui/TestFilterSection";
import { byDate, emptyFilters, filterTests } from "../../utils/listOrder";
import TestInterface from "../../interfaces/test.interface";
import { useState } from "react";
import { CalendarIcon, EllipsisVerticalIcon } from "@heroicons/react/24/solid";
import DefaultIconButton from "../../components/ui/defaultIconButton";
import TestTagChip from "../../components/ui/TestTagChip";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { duplicateTest, deleteTest } from "../../api/tests";
import Swal from "sweetalert2";
import { useToast } from "../../contexts/ToastContext";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
import useSchoolClassesQueries from "../../hooks/schoolClass/useSchoolClassesQueries";
import CheckBoxListItem from "../../components/ui/formInput/checkboxListItem";

export default function TestsListPage() {

    const {allTests, allTestsError, allTestsRefetch, allTestsLoading} = useAllTestsQuery();
    const queryClient = useQueryClient();
    const { showToast } = useToast();
    const [filters, setFilters] = useState(emptyFilters);
    const [oldestFirst, setOldestFirst] = useState(false);
    const filteredTests = filterTests(allTests ?? [], filters).sort(byDate(oldestFirst));
    const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
    const [testToDuplicateId, setTestToDuplicateId] = useState<number | null>(null);
    const [selectedClassIds, setSelectedClassIds] = useState<number[]>([]);
    const navigate = useNavigate();
    const {schoolClasses} = useSchoolClassesQueries();

    const duplicateMutation = useMutation({
        mutationFn: ({testId, classIds}: {testId: number, classIds: number[]}) =>
            duplicateTest(testId, classIds),
        onSuccess: (duplicatedTests: TestInterface[]) => {
            queryClient.setQueryData(["tests"], (oldTests: TestInterface[] | undefined) =>
                oldTests ? [...oldTests, ...duplicatedTests] : duplicatedTests);
            showToast("Évaluation dupliquée avec succès.", "success");
        },
        onError: async (error) => {
            showToast(await getApiErrorMessage(error), "error");
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deleteTest,
        onSuccess: (deletedTest: TestInterface) => {
            queryClient.setQueryData(["tests"], (oldTests: TestInterface[] | undefined) =>
                oldTests ? oldTests.filter((test) => test.id !== deletedTest.id) : []);
            showToast("Évaluation supprimée avec succès.", "success");
        },
        onError: async (error) => {
            showToast(await getApiErrorMessage(error), "error");
        },
    });

    const handleClassSelection = (classId: number) => {
        setSelectedClassIds((currentClassIds) =>
            currentClassIds.includes(classId)
                ? currentClassIds.filter((selectedClassId) => selectedClassId !== classId)
                : [...currentClassIds, classId]
        );
    };

    const handleDuplicate = () => {
        if (testToDuplicateId === null || selectedClassIds.length === 0) return;

        duplicateMutation.mutate({
            testId: testToDuplicateId,
            classIds: selectedClassIds,
        });
        setDuplicateModalOpen(false);
        setTestToDuplicateId(null);
        setSelectedClassIds([]);
    };

    const handleDelete = (test: TestInterface) => {
        void Swal.fire({
            title: "Voulez-vous supprimer cette évaluation ?",
            showCancelButton: true,
            cancelButtonText: "Annuler",
            confirmButtonText: "Delete",
            customClass: {
                confirmButton: "bg-test-300 text-white px-4 py-2 rounded-md hover:bg-amber-600 focus:ring-2 focus:ring-amber-300",
            },
        }).then((result) => {
            if (result.isConfirmed) {
                deleteMutation.mutate(test.id);
            }
        });
    };
    
    if (allTestsLoading) return <Skeleton layout="list" />
    if (allTestsError) return <ErrorNotice error={allTestsError} retry={allTestsRefetch} resource="les évaluations" />

    return(
        <>
        <Card 
            className="mt-6 py-5 bg-test-200 text-black flex justify-between items-center"
        >
            <div className="w-full flex justify-between p-3">
                <BackButton/>
                <h2 className="text-black mb-3 text-center">Mes évaluations</h2>
                <DefaultIconButton onClick={() => {navigate("/tests/new")}} type="add"/>
            </div>
            <TestFilterSection
                tests={allTests ?? []}
                count={filteredTests.length}
                filters={filters}
                onChange={setFilters}
                oldestFirst={oldestFirst}
                onOrder={setOldestFirst}
            />
            {filteredTests && (
            <ul className="mt-3 w-[96%]">
                {filteredTests.map((test) => (
                    <li key={test.id} className="mb-3">
                        <Card className="flex-row items-start justify-between">
                            <Link to={`/tests/${test.id}`} className="min-w-0 flex-1">
                                <CardBody>
                                    <div className="flex gap-1 flex-wrap">
                                        <Chip className="min-w-10" value={test.schoolclass?.name ?? "classe non définie"} style={{ backgroundColor: test.schoolclass?.color ?? 'white'}}/>
                                        <Chip value={test.trimester} />
                                        {test.isBonus && <Chip color="amber" value="Bonus" />}
                                        <Chip 
                                        value={ new Date(test.date).toLocaleDateString()}
                                        icon={<CalendarIcon/>}
                                        className="w-min"/>
                                        {test.testTag && ( <TestTagChip testTag={test.testTag} /> )}
                                    </div>
                                    <Typography as="h3" className="text-black text-lg mt-2 font-semibold">
                                        {test.name}
                                    </Typography>
                                </CardBody>
                            </Link>
                            <Menu placement="bottom-end">
                                <MenuHandler>
                                    <Button
                                        aria-label={`Actions for ${test.name}`}
                                        className="mr-3 flex items-center justify-starts rounded-full bg-transparent p-2 text-gray-700 shadow-none hover:bg-gray-100 hover:shadow-none"
                                    >
                                        <EllipsisVerticalIcon className="h-5 w-5" />
                                    </Button>
                                </MenuHandler>
                                <MenuList>
                                    <MenuItem onClick={() => navigate(`/tests/${test.id}/edit`)}>Éditer</MenuItem>
                                    <MenuItem
                                        onClick={() => {
                                            setTestToDuplicateId(test.id);
                                            setSelectedClassIds([]);
                                            setDuplicateModalOpen(true);
                                        }}
                                        disabled={duplicateMutation.isPending}
                                    >
                                        Dupliquer
                                    </MenuItem>
                                    <MenuItem onClick={() => handleDelete(test)} disabled={deleteMutation.isPending}>
                                        <span className="text-red-600">Supprimer</span>
                                    </MenuItem>
                                </MenuList>
                            </Menu>
                        </Card>
                    </li>
                ))}
            </ul>
            )}
        </Card>
        <Dialog
            open={duplicateModalOpen}
            handler={setDuplicateModalOpen}
            size="sm"
        >
            <DialogHeader>Dupliquer le test</DialogHeader>
            <DialogBody>
                <p>Sélectionnez une ou plusieurs classes pour dupliquer ce test.</p>
                <List className="flex-row flex-wrap">
                    {schoolClasses?.filter((schoolClass) => !schoolClass.isArchived && schoolClass.name !== filteredTests?.find((t) => t.id === testToDuplicateId)?.schoolclass?.name).map((schoolClass) => (
                        <CheckBoxListItem
                            key={schoolClass.id}
                            id={`duplicate-class-${schoolClass.id}`}
                            label={schoolClass.name}
                            checked={selectedClassIds.includes(schoolClass.id)}
                            onClick={() => handleClassSelection(schoolClass.id)}
                        />
                    ))}
                </List>
            </DialogBody>
            <DialogFooter>
                <Button
                    variant="outlined"
                    color="blue"
                    onClick={() => {
                        setDuplicateModalOpen(false);
                        setTestToDuplicateId(null);
                        setSelectedClassIds([]);
                    }}
                >
                    Annuler
                </Button>
                <Button
                    variant="filled"
                    color="blue"
                    onClick={handleDuplicate}
                    disabled={selectedClassIds.length === 0 || duplicateMutation.isPending}
                >
                    Dupliquer
                </Button>
            </DialogFooter>
        </Dialog>
    </>

    )
}
