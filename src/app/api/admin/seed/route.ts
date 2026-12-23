import {
  extractApiError,
  jsonError,
  jsonOk,
  revalidatePortfolio,
} from '@/lib/admin-api';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
} from '@/lib/default-data';
import { PORTFOLIO_BUCKET } from '@/lib/supabase/config';
import { requireAdminUser } from '@/lib/supabase/server';

export async function POST() {
  const auth = await requireAdminUser();
  if (!auth.ok) return jsonError(auth.error, auth.status);

  try {
    const db = auth.db;

    // Ensure storage bucket exists if service role is configured
    try {
      const { data: buckets } = await db.storage.listBuckets();
      if (Array.isArray(buckets) && !buckets.some((b) => b.id === PORTFOLIO_BUCKET)) {
        await db.storage.createBucket(PORTFOLIO_BUCKET, {
          public: true,
          fileSizeLimit: 10 * 1024 * 1024,
          allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
        });
      }
    } catch {
      // Bucket creation may require SQL Editor or service role key; ignore if already created
    }

    const inserted: Record<string, number> = {};

    const { data: existingProfile } = await db
      .from('portfolio_profile')
      .select('id')
      .eq('id', 'main')
      .maybeSingle();

    if (!existingProfile) {
      const { error } = await db.from('portfolio_profile').insert(DEFAULT_PROFILE);
      if (error) return jsonError(extractApiError(error, 'Failed seeding profile.'), 500);
      inserted.profile = 1;
    }

    const stripId = <T extends { id: string }>(rows: T[]) =>
      rows.map((row) =>
        Object.fromEntries(Object.entries(row).filter(([key]) => key !== 'id')),
      );

    const seedIfEmpty = async (table: string, rows: Record<string, unknown>[]) => {
      const { count, error: countErr } = await db
        .from(table)
        .select('id', { count: 'exact', head: true });
      if (countErr) throw countErr;
      if ((count ?? 0) === 0 && rows.length > 0) {
        const { error: insertErr } = await db.from(table).insert(rows);
        if (insertErr) throw insertErr;
        inserted[table] = rows.length;
      }
    };

    await seedIfEmpty('education', stripId(DEFAULT_EDUCATION));
    await seedIfEmpty('skills', stripId(DEFAULT_SKILLS));
    await seedIfEmpty('projects', stripId(DEFAULT_PROJECTS));
    await seedIfEmpty('certificates', stripId(DEFAULT_CERTIFICATES));
    await seedIfEmpty('achievements', stripId(DEFAULT_ACHIEVEMENTS));
    await seedIfEmpty('social_links', stripId(DEFAULT_SOCIAL_LINKS));

    revalidatePortfolio();
    return jsonOk({ seeded: true, inserted });
  } catch (error) {
    return jsonError(extractApiError(error, 'Failed to seed initial resume data.'), 500);
  }
}
