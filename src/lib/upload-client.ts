import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { PORTFOLIO_BUCKET } from '@/lib/supabase/config';
import { validateUploadMetadata, type UploadKind } from '@/lib/validation';

export interface UploadedAssetResult {
  url: string;
  path: string;
}

export async function uploadPortfolioAsset(
  file: File,
  kind: UploadKind,
  oldPath?: string | null,
): Promise<UploadedAssetResult> {
  const check = validateUploadMetadata(
    { name: file.name, type: file.type, size: file.size },
    kind,
  );
  if (!check.valid) {
    throw new Error(check.error);
  }

  // Primary: Signed direct upload to Supabase Storage (handles files up to 10 MB reliably)
  try {
    const signRes = await fetch('/api/admin/storage/signed-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind,
        filename: file.name,
        contentType:
          file.type || (check.extension === '.pdf' ? 'application/pdf' : 'image/png'),
        size: file.size,
      }),
    });

    if (signRes.ok) {
      const signed = (await signRes.json()) as {
        path: string;
        token: string;
        publicUrl: string;
      };
      const supabase = createSupabaseBrowserClient();
      const { error: uploadErr } = await supabase.storage
        .from(PORTFOLIO_BUCKET)
        .uploadToSignedUrl(signed.path, signed.token, file, {
          contentType:
            file.type || (check.extension === '.pdf' ? 'application/pdf' : 'image/png'),
        });

      if (!uploadErr) {
        return { url: signed.publicUrl, path: signed.path };
      }
    }
  } catch {
    // Fall back to server multipart upload below
  }

  // Fallback: Server-side multipart upload
  const formData = new FormData();
  formData.append('file', file);
  formData.append('kind', kind);
  if (oldPath) {
    formData.append('oldPath', oldPath);
  }

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload?.error || 'Upload failed.');
  }

  return { url: payload.url, path: payload.path };
}
