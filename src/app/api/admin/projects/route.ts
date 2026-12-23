import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import {
  normalizeStringArray,
  sanitizeUrl,
  validateNonEmptyText,
} from '@/lib/validation';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  const { data, error } = await auth.db
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return jsonError(extractApiError(error, 'Failed to fetch projects.'), 500);
  return jsonOk({ projects: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();

    const titleRes = validateNonEmptyText(body?.title, 'Project title', 160);
    if (!titleRes.ok) return jsonError(titleRes.error, 400);

    const descRes = validateNonEmptyText(body?.description, 'Project description', 2500);
    if (!descRes.ok) return jsonError(descRes.error, 400);

    const rawLive = typeof body?.live_url === 'string' ? body.live_url.trim() : '';
    const liveUrl = rawLive ? sanitizeUrl(rawLive) : null;
    if (rawLive && !liveUrl) {
      return jsonError('Live URL must be a valid http/https URL.', 400);
    }

    const rawRepo = typeof body?.repo_url === 'string' ? body.repo_url.trim() : '';
    const repoUrl = rawRepo ? sanitizeUrl(rawRepo) : null;
    if (rawRepo && !repoUrl) {
      return jsonError('Repository URL must be a valid http/https URL.', 400);
    }

    const { data, error } = await auth.db
      .from('projects')
      .insert({
        title: titleRes.value,
        subtitle:
          typeof body?.subtitle === 'string' ? body.subtitle.trim().slice(0, 180) : '',
        description: descRes.value,
        technologies: normalizeStringArray(body?.technologies, 20),
        image_url: sanitizeUrl(body?.image_url),
        image_path:
          typeof body?.image_path === 'string' ? body.image_path.trim() || null : null,
        live_url: liveUrl,
        repo_url: repoUrl,
        featured: typeof body?.featured === 'boolean' ? body.featured : false,
        sort_order:
          typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
            ? Math.trunc(body.sort_order)
            : 0,
      })
      .select('*')
      .single();

    if (error) return jsonError(extractApiError(error, 'Failed to create project.'), 500);
    revalidatePortfolio();
    return jsonOk({ project: data }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
