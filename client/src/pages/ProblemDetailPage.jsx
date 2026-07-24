import { Link, useNavigate, useParams } from 'react-router-dom';
import { useProblem, useDeleteProblem } from '../features/problems/hooks';
import Button from '../components/ui/Button';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '../components/ui/Primitives';
import { cn, DIFFICULTY_COLORS, formatDate } from '../lib/utils';

export default function ProblemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isPending, isError, error } = useProblem(id);
  const del = useDeleteProblem();

  if (isPending) return <div className="text-muted-foreground">Loading…</div>;
  if (isError) return <div className="text-destructive">{error.message}</div>;

  const p = data.problem;

  async function handleDelete() {
    if (!window.confirm('Delete this problem? This cannot be undone.')) return;
    await del.mutateAsync(id);
    navigate('/problems');
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link to="/problems" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to problems
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{p.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Solved on {formatDate(p.solvedAt)}</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/problems/${id}/edit`}>
            <Button variant="outline">Edit</Button>
          </Link>
          <Button variant="destructive" onClick={handleDelete} disabled={del.isPending}>
            {del.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'rounded-md border px-2 py-0.5 text-xs font-medium capitalize',
            DIFFICULTY_COLORS[p.difficulty],
          )}
        >
          {p.difficulty}
        </span>
        {p.language && (<Badge variant="outline">{p.language}</Badge>)}
        {p.tags?.map((t) => (
          <Badge key={t} variant="outline" className="font-mono">
            {t}
          </Badge>
        ))}
      </div>

      {p.url && (
        <a
          href={p.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex text-sm text-lime-600 hover:underline dark:text-lime-400"
        >
          {p.url} ↗
        </a>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Notes</CardTitle>
        </CardHeader>
        <CardContent>
          {p.notes ? (
            <pre className="whitespace-pre-wrap font-sans text-sm">{p.notes}</pre>
          ) : (
            <p className="text-sm text-muted-foreground">No notes for this one.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
