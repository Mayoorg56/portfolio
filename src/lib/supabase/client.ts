import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseEnv, hasSupabaseEnv } from './config';

export function createSupabaseBrowserClient() {
  if (!hasSupabaseEnv()) {
    throw new Error(
      'Supabase environment variables are missing. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}
