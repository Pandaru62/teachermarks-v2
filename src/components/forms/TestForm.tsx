import { Skeleton, ErrorNotice } from "../../components/ui/RequestState";
import { Card, List } from "@material-tailwind/react";
import BackButton from "../ui/backButton";
import DefaultButton from "../ui/defaultButton";
import TextInput from "../ui/formInput/textInput";
import Wrapper from "../ui/wrapper";
import { TestFormProps, useTestForm } from "../../hooks/test/useTestForm";
import SelectInput from "../ui/formInput/selectInput";
import TestInterface, { TrimesterEnum } from "../../interfaces/test.interface";
import SelectEnumInput from "../ui/formInput/selectEnumInput";
import useSkillsQuery from "../../hooks/skill/useSkillsQuery";
import DeleteButton from "../ui/defaultIconButton";
import { showWarningAlert } from "../../utils/alerts/warningAlert";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { deleteTest } from "../../api/tests";
import useTestTags from "../../hooks/test/useTestTagsQuery";
import SelectTagInput from "../ui/formInput/selectTagInput";
import CheckBoxListItem from "../ui/formInput/checkboxListItem";
import TextAreaInput from "../ui/formInput/textAreaInput";


export default function TestForm({ initialValues, editTestId, schoolClasses }: TestFormProps) {
  
    const {
        formik,
        selectedSkills,
        setSelectedSkills
    } = useTestForm({initialValues, editTestId});
    const {skills, skillsError, skillsRefetch, skillsLoading} = useSkillsQuery();
    const queryClient = useQueryClient();
    const navigate = useNavigate();


    const handleDelete = () => {
        if(editTestId) {
            showWarningAlert("Voulez-vous supprimer cette évaluation ?", () => mutation.mutate(editTestId), "Évaluation supprimée avec succès", () => navigate("/tests"))
        }
    }

    const mutation = useMutation({
        mutationFn: deleteTest,
        onSuccess: (deletedTest : TestInterface) => {
            queryClient.setQueryData(['allTests'], (oldTests : TestInterface[]) =>
                oldTests ? oldTests.filter((test) => test.id !== deletedTest.id) : []);
        
        },
      });
    
    const {testTags} = useTestTags();

                                        console.log("🚀 ~ TestForm ~ skills:", skills)
                                        console.log("🚀 ~ TestForm ~ skills:", skills)
                                        console.log("🚀 ~ TestForm ~ skills:", skills)
    return(
        <form onSubmit={formik.handleSubmit}>
            <Wrapper extraClass="flex flex-col gap-3">
                <Card 
                    className="mt-6 py-5 bg-test-200 text-black flex justify-between items-center"
                >
                    <div className="w-full flex justify-between items-center p-3">
                        <BackButton/>
                        <h1 className="w-full text-black text-center">Mon évaluation</h1>
                        {editTestId && (
                            <DeleteButton onClick={handleDelete}/>
                        )}
                    </div>
                    <div className="flex flex-col gap-5 w-[96%]">
                        <TextInput
                            label="Nom de l'évaluation"
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.name && formik.errors.name}
                        />

                        <TextAreaInput
                            label="Description de l'évaluation"
                            name="description"
                            value={formik.values.description}
                            onChange={formik.handleChange}
                            error={formik.touched.description && formik.errors.description}
                            rows={2}
                        />

                        <div className="flex flex-col md:grid grid-cols-3 gap-5">
                            <TextInput
                                label="Date de l'évaluation"
                                name="date"
                                type="date"
                                value={formik.values.date}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.date && formik.errors.date}
                            />

                            <SelectEnumInput
                                label="Trimestre"
                                defaultOption={formik.values.trimester}
                                name="trimester"
                                options={Object.values(TrimesterEnum)}
                                onChange={formik.handleChange}
                                error={formik.touched.trimester && formik.errors.trimester}
                            />
                        
                            {schoolClasses && editTestId !== undefined && (
                                <SelectInput
                                    label="Classe"
                                    disabled
                                    value={formik.values.schoolClassId ?? schoolClasses[0].id}
                                    name="schoolClassId"
                                    options={schoolClasses.filter((schoolClass) => schoolClass.isArchived === false).map((schoolClass) => ({id: schoolClass.id, label: schoolClass.name}))}
                                    onChange={(e) => formik.setFieldValue("schoolClassId", Number(e.target.value))}     
                                    error={formik.touched.schoolClassId && formik.errors.schoolClassId}
                                />
                            )}
                        </div>
                        {schoolClasses && !editTestId && (
                            <fieldset>
                                <legend className="w-full text-xl font-semibold text-black text-center">Classes</legend>
                                <div className=" bg-white rounded-xl p-3">
                                    <List className="flex md:flex-row">
                                        {schoolClasses
                                            .filter((schoolClass) => !schoolClass.isArchived)
                                            .map((schoolClass) => (
                                                <CheckBoxListItem
                                                    key={schoolClass.id}
                                                    id={`create-test-class-${schoolClass.id}`}
                                                    label={schoolClass.name}
                                                    checked={formik.values.schoolClassIds?.includes(schoolClass.id) ?? false}
                                                    onClick={() => {
                                                        const selectedClassIds = formik.values.schoolClassIds ?? [];
                                                        void formik.setFieldValue(
                                                            "schoolClassIds",
                                                            selectedClassIds.includes(schoolClass.id)
                                                                ? selectedClassIds.filter((id) => id !== schoolClass.id)
                                                                : [...selectedClassIds, schoolClass.id],
                                                        );
                                                        void formik.setFieldTouched("schoolClassIds", true, false);
                                                    }}
                                                />
                                            ))}
                                    </List>
                                    {formik.touched.schoolClassIds &&
                                        typeof formik.errors.schoolClassIds === "string" && (
                                            <p className="mt-2 text-sm text-red-600">
                                                {formik.errors.schoolClassIds}
                                            </p>
                                        )}
                                </div>
                            </fieldset>
                        )}
                        <div className="flex flex-col md:grid grid-cols-3 gap-5">
                                
                            <TextInput
                                label="Note sur"
                                name="scale"
                                type="number"
                                value={formik.values.scale}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.scale && formik.errors.scale}
                            />

                            <TextInput
                                label="Coefficient"
                                name="coefficient"
                                type="number"
                                step="0.01"
                                value={formik.values.coefficient}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.coefficient && formik.errors.coefficient}
                            />

                            {testTags && testTags?.length > 0 && (
                             <SelectTagInput
                                label="Tag"
                                value={formik.values.testTagId}
                                name="tagId"
                                tags={testTags}
                                onChange={(e) => formik.setFieldValue(
                                    "testTagId",
                                    e.target.value === null ? null : Number(e.target.value),
                                )}
                                error={formik.touched.testTagId && formik.errors.testTagId}
                            />
                            )}

                        </div>
                        <label className="flex items-start gap-3 rounded-xl bg-white p-4 text-left text-black cursor-pointer">
                            <input type="checkbox" name="isBonus" className="mt-1 h-5 w-5 shrink-0 accent-[#076a87]"
                                checked={formik.values.isBonus} onChange={formik.handleChange} />
                            <span>
                                <strong className="block text-[#076a87]">Note Bonus</strong>
                                <span className="block text-sm">La note et chaque compétence comptent séparément, uniquement si elles améliorent une moyenne existante.</span>
                            </span>
                        </label>
                        {skillsLoading && <Skeleton layout="inline" />}
                        <ErrorNotice error={skillsError} retry={skillsRefetch} resource="les compétences" />
                        {skills && (
                            <fieldset>
                                <legend className="w-full text-xl font-semibold text-black text-center mb-1">Compétences</legend>
                                <div className=" bg-white rounded-xl p-3">
                                    <List className="flex md:flex-row">
                                        {skills.map((skill) => (
                                            <CheckBoxListItem
                                                key={skill.id}
                                                id={`skill-${skill.id}`}
                                                label={skill.name}
                                                checked={selectedSkills.some((selectedSkill) => selectedSkill.id === skill.id)}
                                                onClick={() => {
                                                    setSelectedSkills((currentSkills) =>
                                                        currentSkills.some((selectedSkill) => selectedSkill.id === skill.id)
                                                            ? currentSkills.filter((selectedSkill) => selectedSkill.id !== skill.id)
                                                            : [
                                                                ...currentSkills,
                                                                {
                                                                    id: skill.id,
                                                                    name: skill.name,
                                                                    abbreviation: skill.abbreviation,
                                                                },
                                                            ],
                                                    );
                                                }}
                                            />
                                        ))}
                                    </List>
                                    {formik.touched.schoolClassIds &&
                                        typeof formik.errors.schoolClassIds === "string" && (
                                            <p className="mt-2 text-sm text-red-600">
                                                {formik.errors.schoolClassIds}
                                            </p>
                                        )}
                                </div>
                            </fieldset>
                        )}
                        
                    </div>
                    
                </Card>

                <DefaultButton
                    height={75}
                    label="Valider"
                    type="submit"
                    background="bg-test-200"
                    opacity={60}
                />

            </Wrapper>

        </form>

        
    )
}