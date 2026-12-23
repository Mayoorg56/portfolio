import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import { sanitizeUrl, validateNonEmptyText } from '@/lib/validation';

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();
    const platformRes = validateNonEmptyText(body?.platform, 'Platform', 60);
    if (!platformRes.ok) return jsonError(platformRes.error, 400);

    const url = sanitizeUrl(body?.url);
    if (!url) {
      return jsonError('Please provide a valid URL (https:// or mailto:).', 400);
    }

    const label =
      typeof body?.label === 'string' && body.label.trim()
        ? body.label.trim().slice(0, 120)
        : platformRes.value;

    const { data, error } = await auth.db
      .from('social_links')
      .insert({
        platform: platformRes.value,
        label,
        url,
        icon_name:
          typeof body?.icon_name === 'string' && body.icon_name.trim()
            ? body.icon_name.trim().toLowerCase().slice(0, 40)
            : platformRes.value.toLowerCase(),
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : 0,
      })
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to add social link.'), 500);
    revalidatePortfolio();
    return jsonOk({ socialLink: data }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
