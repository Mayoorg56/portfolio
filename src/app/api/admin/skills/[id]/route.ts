import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import { validateNonEmptyText } from '@/lib/validation';

const ALLOWED_CATEGORIES = new Set([
  'Programming',
  'Web Development',
  'Electronics',
  'Productivity',
  'AI & Creative',
  'Soft Skills',
  'Other',
]);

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
      .from('skills')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return jsonError('Skill not found.', 404);

    const nameRes = validateNonEmptyText(body?.name ?? existing.name, 'Skill name', 80);
    if (!nameRes.ok) return jsonError(nameRes.error, 400);

    const category =
      typeof body?.category === 'string' && ALLOWED_CATEGORIES.has(body.category)
        ? body.category
        : existing.category;

    const { data, error } = await auth.db
      .from('skills')
      .update({
        name: nameRes.value,
        category,
        level:
          typeof body?.level === 'string'
            ? body.level.trim().slice(0, 80)
            : existing.level,
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : existing.sort_order,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to update skill.'), 500);
    revalidatePortfolio();
    return jsonOk({ skill: data });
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
  const { error } = await auth.db.from('skills').delete().eq('id', id);
  if (error) return jsonError(extractApiError(error, 'Failed to delete skill.'), 500);

  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
