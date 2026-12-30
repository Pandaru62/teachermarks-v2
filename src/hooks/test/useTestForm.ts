import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import SchoolClassInterface, { SchoolClassWithCountInterface } from '../../interfaces/schoolclass.interface';
import { createTest, editTest } from '../../api/tests';
import TestInterface, { TrimesterEnum } from '../../interfaces/test.interface';
import { useState } from 'react';
import SkillInterface from '../../interfaces/skill.interface';
import Swal from "sweetalert2";
import { useToast } from '../../contexts/ToastContext';

export interface TestFormProps {
  initialValues: { 
    name: string; 
    description: string;
    date: string;
    trimester: TrimesterEnum;
    schoolClass?: SchoolClassInterface;
    schoolClassId?: number;
    schoolClassIds?: number[];
    scale: number;
    coefficient: number;
    isBonus: boolean;
    skills?: Pick<SkillInterface, "id" | "name" | "abbreviation">[],
    testTagId?: number | null
  };
  editTestId?: number;
  schoolClasses? : SchoolClassWithCountInterface[]
}

export const useTestForm = (props : TestFormProps) => {
  const queryClient = useQueryClient();
  const {initialValues, editTestId } = props;
  const navigate = useNavigate();
  const [selectedSkills, setSelectedSkills] = useState<Pick<SkillInterface, "id" | "name" | "abbreviation">[]>(initialValues.skills ?? []);
  const { showToast } = useToast();

  const refreshResults = () => {
    for (const key of ['studentTestsByStudentId', 'schoolClass', 'testsByClass', 'dashboard']) {
      void queryClient.invalidateQueries({queryKey: [key]});
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema: Yup.object({
      name: Yup.string().required("Nom de l'évaluation requis"),
      description: Yup.string(),
      date: Yup.string().required("Veuillez saisir une date"),
      trimester: Yup.mixed<TrimesterEnum>().oneOf(Object.values(TrimesterEnum)),
      ...(!editTestId &&
        {
          schoolClassIds: Yup.array()
            .of(Yup.number().integer().required())
            .min(1, "Veuillez sélectionner au moins une classe")
            .required("Veuillez sélectionner au moins une classe"),
        }),
      scale: Yup.number().positive().required("Veuillez indiquer la note maximale possible"),
      isBonus: Yup.boolean().required(),
      coefficient: Yup.number().positive().required("Veuillez indiquer un coefficient"),
      testTagId: Yup.number().nullable(),
    }),
    onSubmit: async (values) => {
      if(editTestId !== undefined) {
        if(initialValues.skills !== selectedSkills) {
          Swal.fire({
            title: "Voulez-vous modifier les compétences associées à cette évaluation ? Si vous supprimez des compétences, les notes associées seront également supprimées.",
            showCancelButton: true,
            cancelButtonText: "Annuler",
            confirmButtonText: "Oui, modifier",
              customClass: {
                confirmButton:
                  "bg-test-300 text-white px-4 py-2 rounded-md hover:bg-amber-600 focus:ring-2 focus:ring-amber-300",
              },
          }).then(async (result) => {
            if (result.isConfirmed) {
              const editedTest = await editTest(
                {
                  ...values, coefficient: Number(values.coefficient), schoolClassId: values.schoolClassId ?? 0, date: new Date(values.date), skills: selectedSkills
                },
              editTestId
              );
              if(editedTest) {
                refreshResults();
                queryClient.setQueryData(['tests'], (oldTests : TestInterface[]) =>
                  oldTests ? oldTests.map((test) => test.id === editTestId ? editedTest : test) : []);

                queryClient.setQueryData(['test', editTestId], editedTest);

                showToast("Evaluation modifiée avec succès !", "success");
                void navigate("/tests/" + editTestId);
              }
            }
          });
        } else {
          const editedTest = await editTest(
                {
                  ...values, coefficient: Number(values.coefficient),schoolClassId: values.schoolClassId ?? 0, date: new Date(values.date), skills: selectedSkills
                },
              editTestId
              );
              if(editedTest) {
                refreshResults();
                queryClient.setQueryData(['tests'], (oldTests : TestInterface[]) =>
                  oldTests ? oldTests.map((test) => test.id === editTestId ? editedTest : test) : []);

                queryClient.setQueryData(['test', editTestId], editedTest);

                showToast("Evaluation modifiée avec succès !", "success");
                void navigate("/tests/" + editTestId);
              }
            }
        
      } else {
        const formatDate = new Date(values.date).toISOString();
        const newTests = await createTest(
          {
            name: values.name,
            description: values.description,
            schoolClassIds: values.schoolClassIds ?? [],
            date: formatDate,
            trimester: values.trimester,
            scale: values.scale,
            coefficient: Number(values.coefficient),
            isBonus: values.isBonus,
            skills: selectedSkills,
            testTagId: values.testTagId,
          });
        if (newTests.length > 0) {
          refreshResults();

          queryClient.setQueryData(['tests'], (oldTests : TestInterface[]) =>
            oldTests ? [...oldTests, ...newTests] : newTests);

          showToast("Evaluation créée avec succès !", "success");
          void navigate("/tests");
        }
      }
    },
    
  });

  return {
    formik,
    selectedSkills,
    setSelectedSkills
  };
};
