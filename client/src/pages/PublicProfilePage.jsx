import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../api/stats';
import { Card, CardContent, CardHeader, CardTitle, Badge } from '../components/ui/Primitives';
import { cn, DIFFICULTY_COLORS, formatRelative } from '../lib/utils';

export default function PublicProfilePage() {
  const { username } = useParams();

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => publicApi.profile(username),
  });

  if (isPending)
    return <div className="p-10 text-center text-muted-foreground">Loading…</div>;
  if (isError)
    return <div className="p-10 text-center text-destructive">{error.message}</div>;

  const { user, recent, stats } = data;

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          {user.displayName || user.username}
        </h1>
        <p className="text-sm text-muted-foreground">@{user.username}</p>
        {user.bio && <p className="mt-3 text-sm">{user.bio}</p>}
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Problems" value={stats.total} />
        <Stat label="Current streak" value={`${stats.streaks.current} 🔥`} />
        <Stat label="Longest streak" value={stats.streaks.longest} />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Recent</h2>
        <Card>
          <CardContent className="p-0">
            {recent.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">Nothing yet.</div>
            ) : (
              <ul className="divide-y">
                {recent.map((p) => (
                  <li key={p._id} className="flex items-center justify-between p-4">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelative(p.solvedAt)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'rounded-md border px-2 py-0.5 text-xs font-medium capitalize',
                        DIFFICULTY_COLORS[p.difficulty],
                      )}
                    >
                      {p.difficulty}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-normal text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}
