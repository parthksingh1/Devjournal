import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="font-mono text-5xl font-bold text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold tracking-tight">Nothing here.</h1>
      <p className="text-muted-foreground">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link to="/dashboard">
        <Button>Go home</Button>
      </Link>
    </div>
  );
}
