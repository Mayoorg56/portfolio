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
      .from('education')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return jsonError('Education entry not found.', 404);

    const degreeRes = validateNonEmptyText(
      body?.degree ?? existing.degree,
      'Degree / Title',
      140,
    );
    if (!degreeRes.ok) return jsonError(degreeRes.error, 400);

    const instRes = validateNonEmptyText(
      body?.institution ?? existing.institution,
      'Institution',
      160,
    );
    if (!instRes.ok) return jsonError(instRes.error, 400);

    const periodRes = validateNonEmptyText(
      body?.period ?? existing.period,
      'Period',
      80,
    );
    if (!periodRes.ok) return jsonError(periodRes.error, 400);

    const { data, error } = await auth.db
      .from('education')
      .update({
        degree: degreeRes.value,
        field_of_study:
          typeof body?.field_of_study === 'string'
            ? body.field_of_study.trim().slice(0, 140)
            : existing.field_of_study,
        institution: instRes.value,
        location:
          typeof body?.location === 'string'
            ? body.location.trim().slice(0, 120)
            : existing.location,
        period: periodRes.value,
        description:
          typeof body?.description === 'string'
            ? body.description.trim().slice(0, 1200)
            : existing.description,
        grade_or_status:
          typeof body?.grade_or_status === 'string'
            ? body.grade_or_status.trim().slice(0, 80)
            : existing.grade_or_status,
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : existing.sort_order,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to update education.'), 500);
    revalidatePortfolio();
    return jsonOk({ education: data });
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
  const { error } = await auth.db.from('education').delete().eq('id', id);
  if (error) return jsonError(extractApiError(error, 'Failed to delete education.'), 500);

  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
