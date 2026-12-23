export const PORTFOLIO_BUCKET = 'portfolio-assets';

export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';

  return { url, anonKey, serviceRoleKey, adminEmail };
}

export function hasSupabaseEnv(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return (
    Boolean(url) &&
    Boolean(anonKey) &&
    url.startsWith('http') &&
    !url.includes('your-project-id') &&
    !anonKey.includes('your-supabase-anon-key')
  );
}

export function hasServiceRoleEnv(): boolean {
  const { serviceRoleKey } = getSupabaseEnv();
  return (
    hasSupabaseEnv() &&
    Boolean(serviceRoleKey) &&
    !serviceRoleKey.includes('your-supabase-service-role-key')
  );
}
