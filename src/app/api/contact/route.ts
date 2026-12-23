import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/admin-api';
import { hasSupabaseEnv } from '@/lib/supabase/config';
import { createSupabasePublicClient } from '@/lib/supabase/server';
import { isValidEmail, validateNonEmptyText } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Simple honeypot field check for bot submissions
    if (typeof body?.website === 'string' && body.website.trim().length > 0) {
      return jsonOk({ success: true }, 201);
    }

    const nameRes = validateNonEmptyText(body?.sender_name, 'Name', 120);
    if (!nameRes.ok) return jsonError(nameRes.error, 400);

    const emailRes = validateNonEmptyText(body?.sender_email, 'Email', 180);
    if (!emailRes.ok) return jsonError(emailRes.error, 400);
    if (!isValidEmail(emailRes.value)) {
      return jsonError('Please provide a valid email address.', 400);
    }

    const subject =
      typeof body?.subject === 'string' ? body.subject.trim().slice(0, 180) : '';
    const msgRes = validateNonEmptyText(body?.message, 'Message', 2500);
    if (!msgRes.ok) return jsonError(msgRes.error, 400);

    if (!hasSupabaseEnv()) {
      return jsonError(
        'Database storage is not connected yet. Please use the direct email link instead.',
        503,
      );
    }

    const supabase = createSupabasePublicClient();
    const { error } = await supabase.from('contact_messages').insert({
      sender_name: nameRes.value,
      sender_email: emailRes.value,
      subject,
      message: msgRes.value,
    });

    if (error) {
      return jsonError(error.message || 'Unable to send message right now.', 500);
    }

    return jsonOk({ success: true }, 201);
  } catch {
    return jsonError('Invalid request payload.', 400);
  }
}
