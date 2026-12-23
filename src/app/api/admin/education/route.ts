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
    const degreeRes = validateNonEmptyText(body?.degree, 'Degree / Title', 140);
    if (!degreeRes.ok) return jsonError(degreeRes.error, 400);

    const instRes = validateNonEmptyText(body?.institution, 'Institution', 160);
    if (!instRes.ok) return jsonError(instRes.error, 400);

    const periodRes = validateNonEmptyText(body?.period, 'Period', 80);
    if (!periodRes.ok) return jsonError(periodRes.error, 400);

    const { data, error } = await auth.db
      .from('education')
      .insert({
        degree: degreeRes.value,
        field_of_study:
          typeof body?.field_of_study === 'string'
            ? body.field_of_study.trim().slice(0, 140)
            : '',
        institution: instRes.value,
        location:
          typeof body?.location === 'string' ? body.location.trim().slice(0, 120) : '',
        period: periodRes.value,
        description:
          typeof body?.description === 'string'
            ? body.description.trim().slice(0, 1200)
            : '',
        grade_or_status:
          typeof body?.grade_or_status === 'string'
            ? body.grade_or_status.trim().slice(0, 80)
            : '',
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : 0,
      })
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to add education.'), 500);
    revalidatePortfolio();
    return jsonOk({ education: data }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
