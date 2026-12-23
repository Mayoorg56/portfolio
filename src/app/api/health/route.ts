import { NextResponse } from 'next/server';
import { hasServiceRoleEnv, hasSupabaseEnv, PORTFOLIO_BUCKET } from '@/lib/supabase/config';
import { createSupabaseAdminClient, createSupabasePublicClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabaseConfigured = hasSupabaseEnv();
  const serviceRoleConfigured = hasServiceRoleEnv();

  if (!supabaseConfigured) {
    return NextResponse.json({
      ok: true,
      supabaseConfigured: false,
      serviceRoleConfigured: false,
      tablesReady: false,
      bucketReady: false,
    });
  }

  const publicClient = createSupabasePublicClient();
  const adminClient = createSupabaseAdminClient() ?? publicClient;

  const { error: profileErr } = await publicClient
    .from('portfolio_profile')
    .select('id')
    .limit(1);
  const { error: certErr } = await publicClient
    .from('certificates')
    .select('id')
    .limit(1);

  const tablesReady = !profileErr && !certErr;

  let bucketReady = false;
  try {
    const { data: buckets } = await adminClient.storage.listBuckets();
    if (Array.isArray(buckets) && buckets.some((b) => b.id === PORTFOLIO_BUCKET)) {
      bucketReady = true;
    } else {
      const { error: listErr } = await publicClient.storage
        .from(PORTFOLIO_BUCKET)
        .list('', { limit: 1 });
      bucketReady = !listErr;
    }
  } catch {
    bucketReady = false;
  }

  return NextResponse.json({
    ok: true,
    supabaseConfigured,
    serviceRoleConfigured,
    tablesReady,
    bucketReady,
  });
}
