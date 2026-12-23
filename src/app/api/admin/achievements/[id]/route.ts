import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import { validateNonEmptyText } from '@/lib/validation';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const { id } = await context.params;
    const body = await request.json();

    const { data: existing } = await auth.db
      .from('achievements')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return jsonError('Achievement not found.', 404);

    const titleRes = validateNonEmptyText(
      body?.title ?? existing.title,
      'Achievement title',
      160,
    );
    if (!titleRes.ok) return jsonError(titleRes.error, 400);

    const { data, error } = await auth.db
      .from('achievements')
      .update({
        title: titleRes.value,
        organization:
          typeof body?.organization === 'string'
            ? body.organization.trim().slice(0, 160)
            : existing.organization,
        date_label:
          typeof body?.date_label === 'string'
            ? body.date_label.trim().slice(0, 80)
            : existing.date_label,
        category:
          typeof body?.category === 'string' && body.category.trim()
            ? body.category.trim().slice(0, 80)
            : existing.category,
        description:
          typeof body?.description === 'string'
            ? body.description.trim().slice(0, 1500)
            : existing.description,
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : existing.sort_order,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to update achievement.'), 500);
    revalidatePortfolio();
    return jsonOk({ achievement: data });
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
  const { error } = await auth.db.from('achievements').delete().eq('id', id);
  if (error) return jsonError(extractApiError(error, 'Failed to delete achievement.'), 500);

  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
