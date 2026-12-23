#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadDotEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = 'portfolio-assets';

if (!url || !serviceRoleKey || url.includes('your-project-id')) {
  console.error(
    'Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local',
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  console.log('Checking Supabase storage bucket...');
  const { data: buckets, error: bucketListErr } = await supabase.storage.listBuckets();
  if (bucketListErr) {
    console.error('Could not list buckets:', bucketListErr.message);
    process.exit(1);
  }

  if (!buckets.some((b) => b.id === BUCKET)) {
    const { error: createErr } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    });
    if (createErr) {
      console.error('Failed to create bucket:', createErr.message);
      process.exit(1);
    }
    console.log(`Created public storage bucket: ${BUCKET}`);
  } else {
    console.log(`Storage bucket "${BUCKET}" is already present.`);
  }

  const { error: tableErr } = await supabase
    .from('portfolio_profile')
    .select('id')
    .limit(1);

  if (tableErr) {
    console.error(
      '\nDatabase tables are not created yet!\nPlease paste and run supabase/schema.sql in Supabase Dashboard -> SQL Editor, then re-run `npm run setup:supabase`.',
    );
    process.exit(1);
  }

  const { data: profileExists } = await supabase
    .from('portfolio_profile')
    .select('id')
    .eq('id', 'main')
    .maybeSingle();

  if (!profileExists) {
    console.log('Tables exist, seeding initial resume data...');
    const seedSqlPath = path.join(process.cwd(), 'supabase', 'seed.sql');
    console.log(
      `Tip: You can also run ${seedSqlPath} in Supabase SQL Editor, or click "Populate Initial Resume Data" inside /admin after signing in.`,
    );
  } else {
    console.log('Portfolio tables and seed profile are ready.');
  }
}

main();
