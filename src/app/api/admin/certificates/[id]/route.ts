import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  removeStoragePaths,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import { sanitizeUrl, validateNonEmptyText } from '@/lib/validation';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const { id } = await context.params;
    const body = await request.json();

    const { data: existing, error: fetchError } = await auth.db
      .from('certificates')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) {
      return jsonError(extractApiError(fetchError, 'Failed to load certificate.'), 500);
    }
    if (!existing) {
      return jsonError('Certificate not found.', 404);
    }

    const titleRes = validateNonEmptyText(
      body?.title ?? existing.title,
      'Certificate title',
      160,
    );
    if (!titleRes.ok) return jsonError(titleRes.error, 400);

    const orgRes = validateNonEmptyText(
      body?.issuing_organization ?? existing.issuing_organization,
      'Issuing organization',
      160,
    );
    if (!orgRes.ok) return jsonError(orgRes.error, 400);

    const rawVerificationUrl =
      body?.verification_url !== undefined
        ? String(body.verification_url ?? '').trim()
        : existing.verification_url || '';
    const verificationUrl = rawVerificationUrl ? sanitizeUrl(rawVerificationUrl) : null;
    if (rawVerificationUrl && !verificationUrl) {
      return jsonError('Verification URL must be a valid http/https URL.', 400);
    }

    const nextImageUrl =
      body?.image_url !== undefined ? sanitizeUrl(body.image_url) : existing.image_url;
    const nextImagePath =
      body?.image_path !== undefined
        ? (typeof body.image_path === 'string' ? body.image_path.trim() || null : null)
        : existing.image_path;

    const nextPdfUrl =
      body?.pdf_url !== undefined ? sanitizeUrl(body.pdf_url) : existing.pdf_url;
    const nextPdfPath =
      body?.pdf_path !== undefined
        ? (typeof body.pdf_path === 'string' ? body.pdf_path.trim() || null : null)
        : existing.pdf_path;

    const { data, error } = await auth.db
      .from('certificates')
      .update({
        title: titleRes.value,
        issuing_organization: orgRes.value,
        completion_date:
          typeof body?.completion_date === 'string'
            ? body.completion_date.trim().slice(0, 80)
            : existing.completion_date,
        description:
          typeof body?.description === 'string'
            ? body.description.trim().slice(0, 2000)
            : existing.description,
        verification_url: verificationUrl,
        image_url: nextImageUrl,
        image_path: nextImagePath,
        pdf_url: nextPdfUrl,
        pdf_path: nextPdfPath,
        featured:
          typeof body?.featured === 'boolean' ? body.featured : existing.featured,
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : existing.sort_order,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return jsonError(extractApiError(error, 'Failed to update certificate.'), 500);
    }

    const pathsToDelete: Array<string | null> = [];
    if (existing.image_path && existing.image_path !== nextImagePath) {
      pathsToDelete.push(existing.image_path);
    }
    if (existing.pdf_path && existing.pdf_path !== nextPdfPath) {
      pathsToDelete.push(existing.pdf_path);
    }
    await removeStoragePaths(auth.db, pathsToDelete);

    revalidatePortfolio();
    return jsonOk({ certificate: data });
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

  const { data: existing, error: fetchError } = await auth.db
    .from('certificates')
    .select('id, image_path, pdf_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    return jsonError(extractApiError(fetchError, 'Failed to locate certificate.'), 500);
  }
  if (!existing) {
    return jsonError('Certificate not found.', 404);
  }

  const { error } = await auth.db.from('certificates').delete().eq('id', id);
  if (error) {
    return jsonError(extractApiError(error, 'Failed to delete certificate.'), 500);
  }

  await removeStoragePaths(auth.db, [existing.image_path, existing.pdf_path]);
  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
