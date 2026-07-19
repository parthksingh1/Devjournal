/**
 * pages/SettingsPage.jsx — a starter settings page.
 *
 * INTENTIONALLY MINIMAL: This page is a placeholder that shows the current
 * user's info. Extending it (edit bio, toggle isPublic, delete account) is
 * a seeded good-first-issue.
 */

import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Primitives';

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Your account info. More settings coming — see the issues board.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm">
          <Row label="Username" value={`@${user?.username}`} />
          <Row label="Email" value={user?.email} />
          <Row label="Display name" value={user?.displayName || '—'} />
          <Row label="Public profile" value={user?.isPublic ? 'Yes' : 'No'} />
        </CardContent>
      </Card>

      {user?.isPublic && (
        <p className="text-sm text-muted-foreground">
          Your public profile is at{' '}
          <a href={`/u/${user.username}`} className="font-medium text-foreground hover:underline">
            /u/{user.username}
          </a>
        </p>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b py-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
