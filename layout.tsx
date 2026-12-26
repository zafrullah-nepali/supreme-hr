import { redirect } from 'next/navigation';
import { getSessionFromCookies } from '@/lib/auth/otp';
import { isPreviewMode } from '@/lib/data/store';
import { AdminShell } from '@/components/AdminShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = getSessionFromCookies();
  if (!user || user.role === 'employee') {
    redirect('/login');
  }
  return (
    <AdminShell user={user} previewMode={isPreviewMode()}>
      {children}
    </AdminShell>
  );
}
