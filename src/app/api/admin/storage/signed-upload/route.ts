import { randomUUID } from 'node:crypto';
import { NextRequest } from 'next/server';
import { extractApiError, jsonError, jsonOk } from '@/lib/admin-api';
import { PORTFOLIO_BUCKET } from '@/lib/supabase/config';
import { requireAdminUser } from '@/lib/supabase/server';
import {
  sanitizeFilename,
  UPLOAD_RULES,
  validateUploadMetadata,
  type UploadKind,
} from '@/lib/validation';

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();
    const kindRaw = body?.kind;
    const filename = typeof body?.filename === 'string' ? body.filename : '';
    const contentType = typeof body?.contentType === 'string' ? body.contentType : '';
    const size = typeof body?.size === 'number' ? body.size : 0;

    if (typeof kindRaw !== 'string' || !(kindRaw in UPLOAD_RULES)) {
      return jsonError('Invalid upload kind.', 400);
    }

    const kind = kindRaw as UploadKind;
    const check = validateUploadMetadata({ name: filename, type: contentType, size }, kind);
    if (!check.valid) {
      return jsonError(check.error, 400);
    }

    const rule = UPLOAD_RULES[kind];
    const storagePath = `${rule.folder}/${Date.now()}-${randomUUID()}-${sanitizeFilename(filename)}`;

    const { data, error } = await auth.db.storage
      .from(PORTFOLIO_BUCKET)
      .createSignedUploadUrl(storagePath);

    if (error || !data) {
      return jsonError(
        extractApiError(error, 'Unable to initialize signed storage upload.'),
        500,
      );
    }

    const {
      data: { publicUrl },
    } = auth.db.storage.from(PORTFOLIO_BUCKET).getPublicUrl(storagePath);

    return jsonOk({
      signedUrl: data.signedUrl,
      token: data.token,
      path: data.path,
      publicUrl,
    });
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
