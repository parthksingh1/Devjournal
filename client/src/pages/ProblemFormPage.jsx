/**
 * pages/ProblemFormPage.jsx — one page, two modes: create or edit.
 *
 * We pass `mode` in from AppRoutes. On edit, we fetch the existing problem
 * first and pass it in as `initial`. On create, we render an empty form.
 */

import { Link, useNavigate, useParams } from 'react-router-dom';
import ProblemForm from '../features/problems/ProblemForm';
import {
  useProblem,
  useCreateProblem,
  useUpdateProblem,
} from '../features/problems/hooks';

export default function ProblemFormPage({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = mode === 'edit';

  const problemQuery = useProblem(isEdit ? id : null);
  const create = useCreateProblem();
  const update = useUpdateProblem();

  if (isEdit && problemQuery.isPending) return <div>Loading…</div>;
  if (isEdit && problemQuery.isError) return <div className="text-destructive">Not found.</div>;

  async function handleSubmit(data) {
    if (isEdit) {
      await update.mutateAsync({ id, data });
      navigate(`/problems/${id}`);
    } else {
      const { problem } = await create.mutateAsync(data);
      navigate(`/problems/${problem.id}`);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <Link to={isEdit ? `/problems/${id}` : '/problems'} className="text-sm text-muted-foreground hover:text-foreground">
        ← Back
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight">
        {isEdit ? 'Edit problem' : 'Log a problem'}
      </h1>
      <ProblemForm
        initial={isEdit ? problemQuery.data.problem : null}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Save changes' : 'Add problem'}
        submitting={create.isPending || update.isPending}
      />
    </div>
  );
}
