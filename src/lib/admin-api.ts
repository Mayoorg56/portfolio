import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PORTFOLIO_BUCKET } from './supabase/config';

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function revalidatePortfolio() {
  try {
    revalidatePath('/');
    revalidatePath('/admin');
  } catch {
    // Ignore when executed outside Next.js request context (e.g. unit tests)
  }
}

export async function removeStoragePaths(
  db: SupabaseClient,
  paths: Array<string | null | undefined>,
): Promise<void> {
  const uniquePaths = Array.from(
    new Set(paths.map((p) => p?.trim()).filter((p): p is string => Boolean(p))),
  );
  if (uniquePaths.length === 0) return;

  try {
    await db.storage.from(PORTFOLIO_BUCKET).remove(uniquePaths);
  } catch {
    // Non-fatal cleanup error; metadata changes should still succeed
  }
}

export function extractApiError(error: unknown, fallback = 'Operation failed'): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim()) {
      return msg;
    }
  }
  return fallback;
}
