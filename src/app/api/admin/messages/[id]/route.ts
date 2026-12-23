import { NextRequest } from 'next/server';
import { extractApiError, jsonError, jsonOk } from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const { id } = await context.params;
    const body = await request.json();
    const isRead = typeof body?.is_read === 'boolean' ? body.is_read : true;

    const { data, error } = await auth.db
      .from('contact_messages')
      .update({ is_read: isRead })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to update message.'), 500);
    return jsonOk({ message: data });
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  const { id } = await context.params;
  const { error } = await auth.db.from('contact_messages').delete().eq('id', id);
  if (error) return jsonError(extractApiError(error, 'Failed to delete message.'), 500);

  return jsonOk({ deleted: true, id });
}
