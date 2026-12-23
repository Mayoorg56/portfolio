import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  removeStoragePaths,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import {
  normalizeStringArray,
  sanitizeUrl,
  validateNonEmptyText,
} from '@/lib/validation';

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
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) return jsonError(extractApiError(fetchError, 'Load failed.'), 500);
    if (!existing) return jsonError('Project not found.', 404);

    const titleRes = validateNonEmptyText(
      body?.title ?? existing.title,
      'Project title',
      160,
    );
    if (!titleRes.ok) return jsonError(titleRes.error, 400);

    const descRes = validateNonEmptyText(
      body?.description ?? existing.description,
      'Project description',
      2500,
    );
    if (!descRes.ok) return jsonError(descRes.error, 400);

    const rawLive =
      body?.live_url !== undefined
        ? String(body.live_url ?? '').trim()
        : existing.live_url || '';
    const liveUrl = rawLive ? sanitizeUrl(rawLive) : null;
    if (rawLive && !liveUrl) {
      return jsonError('Live URL must be a valid http/https URL.', 400);
    }

    const rawRepo =
      body?.repo_url !== undefined
        ? String(body.repo_url ?? '').trim()
        : existing.repo_url || '';
    const repoUrl = rawRepo ? sanitizeUrl(rawRepo) : null;
    if (rawRepo && !repoUrl) {
      return jsonError('Repository URL must be a valid http/https URL.', 400);
    }

    const nextImageUrl =
      body?.image_url !== undefined ? sanitizeUrl(body.image_url) : existing.image_url;
    const nextImagePath =
      body?.image_path !== undefined
        ? (typeof body.image_path === 'string' ? body.image_path.trim() || null : null)
        : existing.image_path;

    const { data, error } = await auth.db
      .from('projects')
      .update({
        title: titleRes.value,
        subtitle:
          typeof body?.subtitle === 'string'
            ? body.subtitle.trim().slice(0, 180)
            : existing.subtitle,
        description: descRes.value,
        technologies:
          body?.technologies !== undefined
            ? normalizeStringArray(body.technologies, 20)
            : existing.technologies,
        image_url: nextImageUrl,
        image_path: nextImagePath,
        live_url: liveUrl,
        repo_url: repoUrl,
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

    if (error) return jsonError(extractApiError(error, 'Failed to update project.'), 500);

    if (existing.image_path && existing.image_path !== nextImagePath) {
      await removeStoragePaths(auth.db, [existing.image_path]);
    }

    revalidatePortfolio();
    return jsonOk({ project: data });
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
    .from('projects')
    .select('id, image_path')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) return jsonError(extractApiError(fetchError, 'Load failed.'), 500);
  if (!existing) return jsonError('Project not found.', 404);

  const { error } = await auth.db.from('projects').delete().eq('id', id);
  if (error) return jsonError(extractApiError(error, 'Delete failed.'), 500);

  await removeStoragePaths(auth.db, [existing.image_path]);
  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
