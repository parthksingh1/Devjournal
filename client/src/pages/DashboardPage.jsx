import { Link } from 'react-router-dom';
import { useStats } from '../features/stats/hooks';
import { useProblems } from '../features/problems/hooks';
import { StatsGrid, DifficultyChart, TopTagsChart } from '../features/stats/StatsComponents';
import ProblemCard from '../features/problems/ProblemCard';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const statsQuery = useStats();
  const recentQuery = useProblems({ page: 1, limit: 5, sort: '-solvedAt' });

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hey, {user?.displayName || user?.username} 👋
          </h1>
          <p className="text-sm text-muted-foreground">Here&apos;s your journal at a glance.</p>
        </div>
        <Link to="/problems/new">
          <Button>+ Log a problem</Button>
        </Link>
      </div>

      {statsQuery.isPending ? (
        <SkeletonRow />
      ) : statsQuery.isError ? (
        <ErrorBox message={statsQuery.error.message} />
      ) : (
        <>
          <StatsGrid stats={statsQuery.data} />
          <div className="grid gap-4 lg:grid-cols-2">
            <DifficultyChart byDifficulty={statsQuery.data.byDifficulty} />
            <TopTagsChart tags={statsQuery.data.topTags} />
          </div>
        </>
      )}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent</h2>
          <Link to="/problems" className="text-sm text-muted-foreground hover:text-foreground">
            View all →
          </Link>
        </div>
        {recentQuery.isPending ? (
          <SkeletonList />
        ) : recentQuery.data?.items?.length === 0 ? (
          <EmptyDashboard />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {recentQuery.data.items.map((p) => (
              <ProblemCard key={p.id} problem={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}

function SkeletonList() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
      ))}
    </div>
  );
}

function EmptyDashboard() {
  return (
    <div className="rounded-lg border border-dashed p-10 text-center">
      <p className="text-muted-foreground">No problems logged yet.</p>
      <Link to="/problems/new">
        <Button className="mt-3">Log your first problem</Button>
      </Link>
    </div>
  );
}

function ErrorBox({ message }) {
  return (
    <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
      {message}
    </div>
  );
}
