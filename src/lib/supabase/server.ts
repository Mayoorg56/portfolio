import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getSupabaseEnv, hasServiceRoleEnv, hasSupabaseEnv } from './config';

export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  const { url, anonKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is a no-op;
          // middleware handles session refresh.
        }
      },
    },
  });
}

export function createSupabasePublicClient(): SupabaseClient {
  const { url, anonKey } = getSupabaseEnv();
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createSupabaseAdminClient(): SupabaseClient | null {
  if (!hasServiceRoleEnv()) {
    return null;
  }
  const { url, serviceRoleKey } = getSupabaseEnv();
  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export type AdminAuthResult =
  | {
      ok: true;
      user: User;
      supabase: SupabaseClient;
      db: SupabaseClient;
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

export async function requireAdminUser(): Promise<AdminAuthResult> {
  if (!hasSupabaseEnv()) {
    return {
      ok: false,
      status: 503,
      error:
        'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication required. Please sign in as the portfolio administrator.',
    };
  }

  const { adminEmail } = getSupabaseEnv();
  if (adminEmail && user.email?.toLowerCase() !== adminEmail) {
    return {
      ok: false,
      status: 403,
      error: 'Forbidden: This account is not authorized to modify portfolio content.',
    };
  }

  const adminClient = createSupabaseAdminClient();
  return {
    ok: true,
    user,
    supabase,
    db: adminClient ?? supabase,
  };
}
