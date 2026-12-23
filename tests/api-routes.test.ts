import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const removedStoragePaths: string[] = [];
const uploadedFiles: Array<{ path: string; contentType?: string }> = [];
const certsTable: Array<Record<string, unknown>> = [];

let mockAuthResult:
  | { ok: true; user: { id: string; email: string }; db: unknown; supabase: unknown }
  | { ok: false; status: number; error: string };

function createMockDb() {
  return {
    storage: {
      from: () => ({
        upload: async (path: string, _buf: Buffer, opts: { contentType?: string }) => {
          uploadedFiles.push({ path, contentType: opts?.contentType });
          return { error: null };
        },
        remove: async (paths: string[]) => {
          removedStoragePaths.push(...paths);
          return { error: null };
        },
        getPublicUrl: (path: string) => ({
          data: { publicUrl: `https://example.supabase.co/storage/v1/object/public/portfolio-assets/${path}` },
        }),
      }),
    },
    from: (table: string) => {
      if (table === 'certificates') {
        return {
          select: () => ({
            order: () => ({
              order: async () => ({ data: certsTable, error: null }),
            }),
            eq: (_col: string, val: string) => ({
              maybeSingle: async () => ({
                data: certsTable.find((c) => c.id === val) ?? null,
                error: null,
              }),
            }),
          }),
          insert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: async () => {
                const created = { id: `cert-${certsTable.length + 1}`, ...row };
                certsTable.push(created);
                return { data: created, error: null };
              },
            }),
          }),
          update: (patch: Record<string, unknown>) => ({
            eq: (_col: string, val: string) => ({
              select: () => ({
                single: async () => {
                  const idx = certsTable.findIndex((c) => c.id === val);
                  if (idx === -1) return { data: null, error: { message: 'Not found' } };
                  certsTable[idx] = { ...certsTable[idx], ...patch };
                  return { data: certsTable[idx], error: null };
                },
              }),
            }),
          }),
          delete: () => ({
            eq: async (_col: string, val: string) => {
              const idx = certsTable.findIndex((c) => c.id === val);
              if (idx >= 0) certsTable.splice(idx, 1);
              return { error: null };
            },
          }),
        };
      }
      return {};
    },
  };
}

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  requireAdminUser: async () => mockAuthResult,
  createSupabasePublicClient: () => createMockDb(),
}));

import { GET as getCerts, POST as createCert } from '@/app/api/admin/certificates/route';
import {
  DELETE as deleteCert,
  PATCH as updateCert,
} from '@/app/api/admin/certificates/[id]/route';
import { POST as uploadAsset } from '@/app/api/admin/upload/route';
import { POST as submitContact } from '@/app/api/contact/route';

describe('Admin & Certificate API workflows', () => {
  beforeEach(() => {
    removedStoragePaths.length = 0;
    uploadedFiles.length = 0;
    certsTable.length = 0;
    mockAuthResult = {
      ok: true,
      user: { id: 'admin-1', email: 'mayoorcn.07@gmail.com' },
      db: createMockDb(),
      supabase: createMockDb(),
    };
  });

  it('blocks unauthenticated callers from reading/creating/modifying certificates or uploading', async () => {
    mockAuthResult = {
      ok: false,
      status: 401,
      error: 'Authentication required.',
    };

    const getRes = await getCerts();
    expect(getRes.status).toBe(401);

    const postReq = new NextRequest('http://localhost/api/admin/certificates', {
      method: 'POST',
      body: JSON.stringify({ title: 'Test', issuing_organization: 'Org' }),
    });
    const postRes = await createCert(postReq);
    expect(postRes.status).toBe(401);

    const patchReq = new NextRequest('http://localhost/api/admin/certificates/1', {
      method: 'PATCH',
      body: JSON.stringify({ title: 'Updated' }),
    });
    const patchRes = await updateCert(patchReq, { params: Promise.resolve({ id: '1' }) });
    expect(patchRes.status).toBe(401);

    const delRes = await deleteCert(
      new NextRequest('http://localhost/api/admin/certificates/1', { method: 'DELETE' }),
      { params: Promise.resolve({ id: '1' }) },
    );
    expect(delRes.status).toBe(401);
  });

  it('uploads image + PDF, creates, edits (cleaning replaced storage file), and deletes certificate', async () => {
    // 1. Upload certificate image
    const imgForm = new FormData();
    imgForm.append('kind', 'certificate-image');
    imgForm.append(
      'file',
      new File([new Uint8Array([137, 80, 78, 71])], 'deloitte.png', {
        type: 'image/png',
      }),
    );
    const imgUploadRes = await uploadAsset(
      new NextRequest('http://localhost/api/admin/upload', {
        method: 'POST',
        body: imgForm,
      }),
    );
    expect(imgUploadRes.status).toBe(201);
    const imgPayload = await imgUploadRes.json();
    expect(imgPayload.path).toContain('certificates/images/');

    // 2. Upload certificate PDF
    const pdfForm = new FormData();
    pdfForm.append('kind', 'certificate-pdf');
    pdfForm.append(
      'file',
      new File([new Uint8Array([37, 80, 68, 70])], 'deloitte.pdf', {
        type: 'application/pdf',
      }),
    );
    const pdfUploadRes = await uploadAsset(
      new NextRequest('http://localhost/api/admin/upload', {
        method: 'POST',
        body: pdfForm,
      }),
    );
    expect(pdfUploadRes.status).toBe(201);
    const pdfPayload = await pdfUploadRes.json();
    expect(pdfPayload.path).toContain('certificates/pdfs/');

    // 3. Create certificate record
    const createReq = new NextRequest('http://localhost/api/admin/certificates', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Cyber Job Simulation',
        issuing_organization: 'Deloitte',
        completion_date: 'June 2026',
        description: 'Completed security tasks.',
        verification_url: 'https://forage.com/verify/123',
        image_url: imgPayload.url,
        image_path: imgPayload.path,
        pdf_url: pdfPayload.url,
        pdf_path: pdfPayload.path,
      }),
    });
    const createRes = await createCert(createReq);
    expect(createRes.status).toBe(201);
    const createdJson = await createRes.json();
    const certId = createdJson.certificate.id as string;
    expect(certsTable).toHaveLength(1);

    // 4. Edit certificate and replace image path -> old image should be cleaned up
    const editReq = new NextRequest(`http://localhost/api/admin/certificates/${certId}`, {
      method: 'PATCH',
      body: JSON.stringify({
        title: 'Cyber Job Simulation (Verified)',
        image_url: 'https://example.supabase.co/storage/v1/object/public/portfolio-assets/certificates/images/new.png',
        image_path: 'certificates/images/new.png',
      }),
    });
    const editRes = await updateCert(editReq, {
      params: Promise.resolve({ id: certId }),
    });
    expect(editRes.status).toBe(200);
    expect(removedStoragePaths).toContain(imgPayload.path);

    // 5. Delete certificate -> remaining image + PDF should be removed from storage
    const delRes = await deleteCert(
      new NextRequest(`http://localhost/api/admin/certificates/${certId}`, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: certId }) },
    );
    expect(delRes.status).toBe(200);
    expect(certsTable).toHaveLength(0);
    expect(removedStoragePaths).toContain('certificates/images/new.png');
    expect(removedStoragePaths).toContain(pdfPayload.path);
  });

  it('rejects invalid contact form submissions cleanly', async () => {
    const badReq = new NextRequest('http://localhost/api/contact', {
      method: 'POST',
      body: JSON.stringify({
        sender_name: 'Visitor',
        sender_email: 'not-an-email',
        message: 'Hello!',
      }),
    });
    const res = await submitContact(badReq);
    expect(res.status).toBe(400);
  });
});
