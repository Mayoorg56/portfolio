import { NextRequest } from 'next/server';
import {
  extractApiError,
  jsonError,
  jsonOk,
  removeStoragePaths,
  revalidatePortfolio,
} from '@/lib/admin-api';
import { DEFAULT_PROFILE } from '@/lib/default-data';
import { requireAdminUser } from '@/lib/supabase/server';
import {
  isValidEmail,
  normalizeStringArray,
  sanitizeUrl,
  validateNonEmptyText,
} from '@/lib/validation';

export async function GET() {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  const { data, error } = await auth.db
    .from('portfolio_profile')
    .select('*')
    .eq('id', 'main')
    .maybeSingle();

  if (error) return jsonError(extractApiError(error, 'Failed to fetch profile.'), 500);
  return jsonOk({ profile: data ?? DEFAULT_PROFILE });
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const body = await request.json();

    const { data: existing } = await auth.db
      .from('portfolio_profile')
      .select('*')
      .eq('id', 'main')
      .maybeSingle();

    const base = existing ?? DEFAULT_PROFILE;

    const nameRes = validateNonEmptyText(
      body?.full_name ?? base.full_name,
      'Full name',
      120,
    );
    if (!nameRes.ok) return jsonError(nameRes.error, 400);

    const headlineRes = validateNonEmptyText(
      body?.headline ?? base.headline,
      'Headline',
      200,
    );
    if (!headlineRes.ok) return jsonError(headlineRes.error, 400);

    const emailVal =
      typeof body?.email === 'string' ? body.email.trim() : base.email;
    if (emailVal && !isValidEmail(emailVal)) {
      return jsonError('Please provide a valid email address.', 400);
    }

    const nextProfileImageUrl =
      body?.profile_image_url !== undefined
        ? sanitizeUrl(body.profile_image_url)
        : base.profile_image_url;
    const nextProfileImagePath =
      body?.profile_image_path !== undefined
        ? (typeof body.profile_image_path === 'string'
            ? body.profile_image_path.trim() || null
            : null)
        : base.profile_image_path;

    const nextResumeUrl =
      body?.resume_pdf_url !== undefined
        ? sanitizeUrl(body.resume_pdf_url)
        : base.resume_pdf_url;
    const nextResumePath =
      body?.resume_pdf_path !== undefined
        ? (typeof body.resume_pdf_path === 'string'
            ? body.resume_pdf_path.trim() || null
            : null)
        : base.resume_pdf_path;

    const resumeChanged =
      nextResumePath !== base.resume_pdf_path || nextResumeUrl !== base.resume_pdf_url;

    const payload = {
      id: 'main',
      full_name: nameRes.value,
      headline: headlineRes.value,
      tagline:
        typeof body?.tagline === 'string'
          ? body.tagline.trim().slice(0, 400)
          : base.tagline,
      about_summary:
        typeof body?.about_summary === 'string'
          ? body.about_summary.trim().slice(0, 4000)
          : base.about_summary,
      career_objective:
        typeof body?.career_objective === 'string'
          ? body.career_objective.trim().slice(0, 1500)
          : base.career_objective,
      location:
        typeof body?.location === 'string'
          ? body.location.trim().slice(0, 160)
          : base.location,
      email: emailVal,
      phone:
        typeof body?.phone === 'string' ? body.phone.trim().slice(0, 40) : base.phone,
      show_phone_publicly:
        typeof body?.show_phone_publicly === 'boolean'
          ? body.show_phone_publicly
          : base.show_phone_publicly,
      availability_badge:
        typeof body?.availability_badge === 'string'
          ? body.availability_badge.trim().slice(0, 120)
          : base.availability_badge,
      profile_image_url: nextProfileImageUrl,
      profile_image_path: nextProfileImagePath,
      resume_pdf_url: nextResumeUrl,
      resume_pdf_path: nextResumePath,
      resume_updated_at: resumeChanged
        ? nextResumeUrl
          ? new Date().toISOString()
          : null
        : base.resume_updated_at,
      languages:
        body?.languages !== undefined
          ? normalizeStringArray(body.languages, 20)
          : base.languages,
      interests:
        body?.interests !== undefined
          ? normalizeStringArray(body.interests, 20)
          : base.interests,
    };

    const { data, error } = await auth.db
      .from('portfolio_profile')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      return jsonError(extractApiError(error, 'Failed to update profile.'), 500);
    }

    const oldPaths: Array<string | null | undefined> = [];
    if (base.profile_image_path && base.profile_image_path !== nextProfileImagePath) {
      oldPaths.push(base.profile_image_path);
    }
    if (base.resume_pdf_path && base.resume_pdf_path !== nextResumePath) {
      oldPaths.push(base.resume_pdf_path);
    }
    await removeStoragePaths(auth.db, oldPaths);

    revalidatePortfolio();
    return jsonOk({ profile: data });
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
