import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '../../components/ui/Primitives';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export function StatsGrid({ stats }) {
  const { total, streaks, byDifficulty } = stats;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Problems solved" value={total} />
      <StatCard label="Current streak" value={`${streaks.current} 🔥`} />
      <StatCard label="Longest streak" value={streaks.longest} />
      <StatCard label="Easy · Medium · Hard" value={`${byDifficulty.easy} · ${byDifficulty.medium} · ${byDifficulty.hard}`} />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
      </CardContent>
    </Card>
  );
}

const DIFFICULTY_PALETTE = ['#10b981', '#f59e0b', '#f43f5e'];

export function DifficultyChart({ byDifficulty }) {
  const data = [
    { name: 'Easy', value: byDifficulty.easy },
    { name: 'Medium', value: byDifficulty.medium },
    { name: 'Hard', value: byDifficulty.hard },
  ];
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>By difficulty</CardTitle>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <EmptyState message="No problems yet." />
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={DIFFICULTY_PALETTE[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 flex justify-center gap-4 text-xs text-muted-foreground">
          {data.map((d, i) => (
            <span key={d.name} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: DIFFICULTY_PALETTE[i] }} />
              {d.name} ({d.value})
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function TopTagsChart({ tags }) {
  const data = (tags || []).slice(0, 8).map((t) => ({ tag: t.tag, count: t.count }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top tags</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <EmptyState message="No tags yet — add some when logging problems." />
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="tag" width={90} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}
                />
                <Bar dataKey="count" fill="#84cc16" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
