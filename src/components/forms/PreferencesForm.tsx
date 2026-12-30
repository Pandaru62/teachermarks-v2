import { usePreferencesForm } from '../../hooks/profile/usePreferencesForm';
import { TrimesterEnum } from '../../interfaces/test.interface';

export default function PreferencesForm() {
  const { formik } = usePreferencesForm();
  return (
    <form onSubmit={formik.handleSubmit} className="flex flex-1 flex-col gap-5">
      <fieldset disabled={formik.isSubmitting}>
        <legend className="mb-3 text-sm text-gray-700">
          Ce trimestre est sélectionné à l’ouverture des résultats et à la création d’une évaluation.
        </legend>
        <div className="flex gap-1 rounded-xl bg-gray-100 p-1">
          {Object.values(TrimesterEnum).map(term => (
            <label key={term} className="flex-1 cursor-pointer">
              <input type="radio" name="current_trimester" value={term} className="peer sr-only"
                checked={formik.values.current_trimester === term} onChange={formik.handleChange} />
              <span className="block rounded-lg py-3 text-center font-bold peer-checked:bg-test-100 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-test-300">
                {term}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" disabled={!formik.dirty || formik.isSubmitting}
        className="mt-auto rounded-xl bg-test-300 px-4 py-3 font-bold text-black hover:brightness-95 disabled:cursor-default disabled:bg-gray-100 disabled:text-gray-600">
        {formik.isSubmitting ? 'Enregistrement…' : 'Enregistrer le trimestre'}
      </button>
    </form>
  );
}
