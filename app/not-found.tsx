import Link from 'next/link';
import { FullPage } from '@/components/ui';

export default function NotFound() {
  return (
    <FullPage>
      <h1 className="card-title">Page not found</h1>
      <p className="text-muted">There is nothing at this address.</p>
      <Link href="/summary" className="btn-primary w-full">Go to Summary</Link>
    </FullPage>
  );
}
