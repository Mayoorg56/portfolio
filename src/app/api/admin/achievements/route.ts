import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import { validateNonEmptyText } from '@/lib/validation';

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();
    const titleRes = validateNonEmptyText(body?.title, 'Achievement title', 160);
    if (!titleRes.ok) return jsonError(titleRes.error, 400);

    const { data, error } = await auth.db
      .from('achievements')
      .insert({
        title: titleRes.value,
        organization:
          typeof body?.organization === 'string'
            ? body.organization.trim().slice(0, 160)
            : '',
        date_label:
          typeof body?.date_label === 'string'
            ? body.date_label.trim().slice(0, 80)
            : '',
        category:
          typeof body?.category === 'string' && body.category.trim()
            ? body.category.trim().slice(0, 80)
            : 'Achievement',
        description:
          typeof body?.description === 'string'
            ? body.description.trim().slice(0, 1500)
            : '',
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : 0,
      })
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to add achievement.'), 500);
    revalidatePortfolio();
    return jsonOk({ achievement: data }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
