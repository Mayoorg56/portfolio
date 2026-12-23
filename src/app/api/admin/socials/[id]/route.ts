import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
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

    const { data: existing } = await auth.db
      .from('social_links')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return jsonError('Social link not found.', 404);

    const platformRes = validateNonEmptyText(
      body?.platform ?? existing.platform,
      'Platform',
      60,
    );
    if (!platformRes.ok) return jsonError(platformRes.error, 400);

    const url = body?.url !== undefined ? sanitizeUrl(body.url) : existing.url;
    if (!url) {
      return jsonError('Please provide a valid URL (https:// or mailto:).', 400);
    }

    const { data, error } = await auth.db
      .from('social_links')
      .update({
        platform: platformRes.value,
        label:
          typeof body?.label === 'string' && body.label.trim()
            ? body.label.trim().slice(0, 120)
            : existing.label,
        url,
        icon_name:
          typeof body?.icon_name === 'string' && body.icon_name.trim()
            ? body.icon_name.trim().toLowerCase().slice(0, 40)
            : existing.icon_name,
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : existing.sort_order,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to update social link.'), 500);
    revalidatePortfolio();
    return jsonOk({ socialLink: data });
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
  const { error } = await auth.db.from('social_links').delete().eq('id', id);
  if (error) return jsonError(extractApiError(error, 'Failed to delete social link.'), 500);

  revalidatePortfolio();
  return jsonOk({ deleted: true, id });
}
