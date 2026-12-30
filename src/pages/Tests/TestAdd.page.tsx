import { Skeleton, ErrorNotice } from '../../components/ui/RequestState';
import { Link } from 'react-router-dom';
import TestForm from '../../components/forms/TestForm';
import Wrapper from '../../components/ui/wrapper';
import useSchoolClassesQueries from '../../hooks/schoolClass/useSchoolClassesQueries';
import { useCurrentTrimester } from '../../hooks/profile/useCurrentTrimester';
import { TrimesterEnum } from '../../interfaces/test.interface';

export default function TestAddPage() {
  const today = new Date().toISOString().split('T')[0];
  const { schoolClasses, schoolClassesError, schoolClassesRefetch, schoolClassesLoading } =
    useSchoolClassesQueries();
  const { currentTrimester, isLoading } = useCurrentTrimester();

  return (
    <Wrapper>
      <ErrorNotice error={schoolClassesError} retry={schoolClassesRefetch} resource="les classes" />
      {(schoolClassesLoading || isLoading) && <Skeleton layout="form" />}
      {!isLoading && schoolClasses &&
        (schoolClasses.length > 0 ? (
          <TestForm
            initialValues={{
              name: '',
              coefficient: 1,
              isBonus: false,
              date: today,
              description: '',
              scale: 20,
              trimester: currentTrimester ?? TrimesterEnum.TR1,
              schoolClassIds: []
            }}
            schoolClasses={schoolClasses}
          />
        ) : (
          <div className="my-4 rounded-xl bg-white p-5">
            Créez une classe avant d’ajouter une évaluation.{' '}
            <Link className="underline font-bold" to="/forms/new">
              Ajouter une classe
            </Link>
          </div>
        ))}
    </Wrapper>
  );
}
