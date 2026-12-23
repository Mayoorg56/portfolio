import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { requireAdminUser } from '@/lib/supabase/server';
import { sanitizeUrl, validateNonEmptyText } from '@/lib/validation';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  const { data, error } = await auth.db
    .from('certificates')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) return jsonError(extractApiError(error, 'Failed to fetch certificates.'), 500);
  return jsonOk({ certificates: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();

    const titleRes = validateNonEmptyText(body?.title, 'Certificate title', 160);
    if (!titleRes.ok) return jsonError(titleRes.error, 400);

    const orgRes = validateNonEmptyText(
      body?.issuing_organization,
      'Issuing organization',
      160,
    );
    if (!orgRes.ok) return jsonError(orgRes.error, 400);

    const completionDate =
      typeof body?.completion_date === 'string'
        ? body.completion_date.trim().slice(0, 80)
        : '';
    const description =
      typeof body?.description === 'string' ? body.description.trim().slice(0, 2000) : '';

    const rawVerificationUrl =
      typeof body?.verification_url === 'string' ? body.verification_url.trim() : '';
    const verificationUrl = rawVerificationUrl ? sanitizeUrl(rawVerificationUrl) : null;
    if (rawVerificationUrl && !verificationUrl) {
      return jsonError('Verification URL must be a valid http/https URL.', 400);
    }

    const imageUrl = sanitizeUrl(body?.image_url);
    const pdfUrl = sanitizeUrl(body?.pdf_url);
    const imagePath =
      typeof body?.image_path === 'string' ? body.image_path.trim() || null : null;
    const pdfPath =
      typeof body?.pdf_path === 'string' ? body.pdf_path.trim() || null : null;

    const featured = typeof body?.featured === 'boolean' ? body.featured : true;
    const sortOrder =
      typeof body?.sort_order === 'number' && Number.isFinite(body.sort_order)
        ? Math.trunc(body.sort_order)
        : 0;

    const { data, error } = await auth.db
      .from('certificates')
      .insert({
        title: titleRes.value,
        issuing_organization: orgRes.value,
        completion_date: completionDate,
        description,
        verification_url: verificationUrl,
        image_url: imageUrl,
        image_path: imagePath,
        pdf_url: pdfUrl,
        pdf_path: pdfPath,
        featured,
        sort_order: sortOrder,
      })
      .select('*')
      .single();

    if (error) {
      return jsonError(extractApiError(error, 'Failed to create certificate.'), 500);
    }

    revalidatePortfolio();
    return jsonOk({ certificate: data }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
