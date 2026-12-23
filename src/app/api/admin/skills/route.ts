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

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();
    const nameRes = validateNonEmptyText(body?.name, 'Skill name', 80);
    if (!nameRes.ok) return jsonError(nameRes.error, 400);

    const category =
      typeof body?.category === 'string' && ALLOWED_CATEGORIES.has(body.category)
        ? body.category
        : 'Other';

    const level =
      typeof body?.level === 'string' ? body.level.trim().slice(0, 80) : '';
    const sortOrder =
      typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
        ? Math.trunc(body.sort_order)
        : 0;

    const { data, error } = await auth.db
      .from('skills')
      .insert({
        name: nameRes.value,
        category,
        level,
        sort_order: sortOrder,
      })
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to add skill.'), 500);
    revalidatePortfolio();
    return jsonOk({ skill: data }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
