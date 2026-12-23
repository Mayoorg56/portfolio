import { randomUUID } from 'node:crypto';
import { NextRequest } from 'next/server';
import { extractApiError, jsonError, jsonOk, removeStoragePaths } from '@/lib/admin-api';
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
    const formData = await request.formData();
    const file = formData.get('file');
    const kindRaw = formData.get('kind');
    const oldPathRaw = formData.get('oldPath');

    if (!(file instanceof File)) {
      return jsonError('No file provided.', 400);
    }
    if (typeof kindRaw !== 'string' || !(kindRaw in UPLOAD_RULES)) {
      return jsonError('Invalid upload type.', 400);
    }

    const kind = kindRaw as UploadKind;
    const check = validateUploadMetadata(
      { name: file.name, type: file.type, size: file.size },
      kind,
    );
    if (!check.valid) {
      return jsonError(check.error, 400);
    }

    const rule = UPLOAD_RULES[kind];
    const safeName = sanitizeFilename(file.name);
    const storagePath = `${rule.folder}/${Date.now()}-${randomUUID()}-${safeName}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await auth.db.storage
      .from(PORTFOLIO_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type || (check.extension === '.pdf' ? 'application/pdf' : 'image/png'),
        upsert: false,
      });

    if (uploadError) {
      return jsonError(extractApiError(uploadError, 'Failed to upload file to storage.'), 500);
    }

    if (typeof oldPathRaw === 'string' && oldPathRaw.trim()) {
      await removeStoragePaths(auth.db, [oldPathRaw]);
    }

    const {
      data: { publicUrl },
    } = auth.db.storage.from(PORTFOLIO_BUCKET).getPublicUrl(storagePath);

    return jsonOk(
      {
        url: publicUrl,
        path: storagePath,
        contentType: file.type,
        size: file.size,
      },
      201,
    );
  } catch (error) {
    return jsonError(extractApiError(error, 'Upload failed.'), 500);
  }
}
