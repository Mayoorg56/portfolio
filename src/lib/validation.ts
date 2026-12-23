export type UploadKind =
  | 'certificate-image'
  | 'certificate-pdf'
  | 'profile-image'
  | 'project-image'
  | 'resume-pdf';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_PDF_MIME_TYPES = ['application/pdf'] as const;

export const UPLOAD_RULES: Record<
  UploadKind,
  {
    folder: string;
    allowedMimeTypes: readonly string[];
    allowedExtensions: readonly string[];
    maxBytes: number;
  }
> = {
  'certificate-image': {
    folder: 'certificates/images',
    allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxBytes: 10 * 1024 * 1024,
  },
  'certificate-pdf': {
    folder: 'certificates/pdfs',
    allowedMimeTypes: ALLOWED_PDF_MIME_TYPES,
    allowedExtensions: ['.pdf'],
    maxBytes: 10 * 1024 * 1024,
  },
  'profile-image': {
    folder: 'avatars',
    allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxBytes: 5 * 1024 * 1024,
  },
  'project-image': {
    folder: 'projects',
    allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
    maxBytes: 5 * 1024 * 1024,
  },
  'resume-pdf': {
    folder: 'resumes',
    allowedMimeTypes: ALLOWED_PDF_MIME_TYPES,
    allowedExtensions: ['.pdf'],
    maxBytes: 10 * 1024 * 1024,
  },
};

export function sanitizeFilename(filename: string): string {
  const base = filename.trim().split(/[/\\]/).pop() || 'file';
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_');
  return cleaned.slice(0, 120) || 'file';
}

export function validateUploadMetadata(
  input: { name: string; type: string; size: number },
  kind: UploadKind,
): { valid: true; extension: string } | { valid: false; error: string } {
  const rule = UPLOAD_RULES[kind];
  if (!rule) {
    return { valid: false, error: 'Unsupported upload target.' };
  }

  if (input.size <= 0) {
    return { valid: false, error: 'Selected file is empty.' };
  }

  if (input.size > rule.maxBytes) {
    const maxMb = Math.round(rule.maxBytes / (1024 * 1024));
    return {
      valid: false,
      error: `File exceeds maximum allowed size of ${maxMb} MB.`,
    };
  }

  const lowerName = input.name.toLowerCase();
  const matchedExt = rule.allowedExtensions.find((ext) => lowerName.endsWith(ext));
  const mimeOk = rule.allowedMimeTypes.includes(input.type.toLowerCase());

  if (!matchedExt || (!mimeOk && input.type !== '')) {
    return {
      valid: false,
      error: `Invalid file type. Allowed formats: ${rule.allowedExtensions.join(', ')}`,
    };
  }

  return { valid: true, extension: matchedExt };
}

export function sanitizeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('tel:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }

  // Allow bare domains like linkedin.com/... by auto-prefixing https://
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return null;
}

export function validateNonEmptyText(
  value: unknown,
  fieldLabel: string,
  maxLength = 500,
): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof value !== 'string') {
    return { ok: false, error: `${fieldLabel} must be text.` };
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return { ok: false, error: `${fieldLabel} is required.` };
  }
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: `${fieldLabel} must be under ${maxLength} characters.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function normalizeStringArray(value: unknown, maxItems = 30): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
