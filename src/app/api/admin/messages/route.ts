import { extractApiError, jsonError, jsonOk } from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  const { data, error } = await auth.db
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return jsonError(extractApiError(error, 'Failed to fetch messages.'), 500);
  return jsonOk({ messages: data ?? [] });
}
