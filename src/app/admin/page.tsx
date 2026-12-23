import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import { AdminDashboardClient } from '@/components/admin/admin-dashboard-client';
import { getPortfolioData } from '@/lib/portfolio-service';
import { hasSupabaseEnv, PORTFOLIO_BUCKET } from '@/lib/supabase/config';
import { requireAdminUser } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!hasSupabaseEnv()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-4 py-12 dark:bg-[#09090B]">
        <div className="glass-panel max-w-xl rounded-2xl border-t-2 border-t-gold-500 p-8 dark:border-t-gold-400">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-600 dark:text-gold-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            Connect Supabase to Unlock the Admin Dashboard
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Your portfolio frontend is active with your resume data, and all backend
            database, authentication, and file-upload routes are ready. Complete these
            3 steps to enable persistent uploads and editing:
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
            <li>
              Create a project on <strong>Supabase</strong> and copy{' '}
              <code className="font-mono">.env.example</code> to{' '}
              <code className="font-mono">.env.local</code> with your URL and keys.
            </li>
            <li>
              Paste <code className="font-mono">supabase/schema.sql</code> and{' '}
              <code className="font-mono">supabase/seed.sql</code> into the Supabase SQL
              Editor and run them.
            </li>
            <li>
              Create your admin user under{' '}
              <strong>Supabase Authentication → Users</strong>, then sign in at{' '}
              <code className="font-mono">/admin/login</code>.
            </li>
          </ol>
          <div className="mt-6 flex gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white dark:bg-gold-400 dark:text-zinc-950"
            >
              <ArrowLeft className="h-4 w-4" />
              Return to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const auth = await requireAdminUser();
  if (!auth.ok) {
    redirect(
      auth.status === 403
        ? '/admin/login?error=unauthorized_account'
        : '/admin/login',
    );
  }

  const [portfolioData, bucketsRes, profileTableRes] = await Promise.all([
    getPortfolioData(),
    auth.db.storage.listBuckets(),
    auth.db.from('portfolio_profile').select('id').limit(1),
  ]);

  const tablesReady = !profileTableRes.error;
  const bucketReady =
    Array.isArray(bucketsRes.data) &&
    bucketsRes.data.some((b) => b.id === PORTFOLIO_BUCKET);

  return (
    <AdminDashboardClient
      initialData={portfolioData}
      adminEmail={auth.user.email || 'Administrator'}
      tablesReady={tablesReady}
      bucketReady={bucketReady}
    />
  );
}
