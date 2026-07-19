import { Link } from 'react-router-dom';
import { Card, Badge } from '../../components/ui/Primitives';
import { cn, DIFFICULTY_COLORS, formatRelative } from '../../lib/utils';

export default function ProblemCard({ problem }) {
  return (
    <Link to={`/problems/${problem.id}`}>
      <Card className="p-4 transition-colors hover:bg-accent">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-medium">{problem.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {formatRelative(problem.solvedAt)}
            </p>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium capitalize',
              DIFFICULTY_COLORS[problem.difficulty],
            )}
          >
            {problem.difficulty}
          </span>
        </div>
        {problem.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {problem.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="outline" className="font-mono">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </Card>
    </Link>
  );
}
