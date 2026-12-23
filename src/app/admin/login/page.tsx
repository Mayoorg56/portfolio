import { Suspense } from 'react';
import { hasSupabaseEnv } from '@/lib/supabase/config';
import { AdminLoginForm } from '@/components/admin/admin-login-form';

export const dynamic = 'force-dynamic';

export default function AdminLoginPage() {
  const configured = hasSupabaseEnv();
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-[#05070C]" />}>
      <AdminLoginForm supabaseConfigured={configured} />
    </Suspense>
  );
}
