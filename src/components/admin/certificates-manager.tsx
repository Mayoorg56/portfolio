'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import {
  Award,
  Calendar,
  ExternalLink,
  Eye,
  FileText,
  ImageIcon,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { uploadPortfolioAsset } from '@/lib/upload-client';
import type { CertificateItem } from '@/types/portfolio';

interface CertificatesManagerProps {
  certificates: CertificateItem[];
  onChange: (next: CertificateItem[]) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

interface CertFormState {
  title: string;
  issuing_organization: string;
  completion_date: string;
  description: string;
  verification_url: string;
  image_url: string;
  image_path: string;
  pdf_url: string;
  pdf_path: string;
  featured: boolean;
  sort_order: number;
}

const EMPTY_FORM: CertFormState = {
  title: '',
  issuing_organization: '',
  completion_date: '',
  description: '',
  verification_url: '',
  image_url: '',
  image_path: '',
  pdf_url: '',
  pdf_path: '',
  featured: true,
  sort_order: 0,
};

export function CertificatesManager({
  certificates,
  onChange,
  onNotify,
}: CertificatesManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CertFormState>(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [previewCert, setPreviewCert] = useState<CertificateItem | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: certificates.length + 1 });
    setFormOpen(true);
  };

  const openEdit = (cert: CertificateItem) => {
    setEditingId(cert.id);
    setForm({
      title: cert.title,
      issuing_organization: cert.issuing_organization,
      completion_date: cert.completion_date || '',
      description: cert.description || '',
      verification_url: cert.verification_url || '',
      image_url: cert.image_url || '',
      image_path: cert.image_path || '',
      pdf_url: cert.pdf_url || '',
      pdf_path: cert.pdf_path || '',
      featured: cert.featured,
      sort_order: cert.sort_order,
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploaded = await uploadPortfolioAsset(
        file,
        'certificate-image',
        form.image_path || undefined,
      );
      setForm((prev) => ({
        ...prev,
        image_url: uploaded.url,
        image_path: uploaded.path,
      }));
      onNotify('Certificate image uploaded. Click Save to publish.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to upload certificate image.',
        'error',
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePdfUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingPdf(true);
    try {
      const uploaded = await uploadPortfolioAsset(
        file,
        'certificate-pdf',
        form.pdf_path || undefined,
      );
      setForm((prev) => ({
        ...prev,
        pdf_url: uploaded.url,
        pdf_path: uploaded.path,
      }));
      onNotify('Certificate PDF uploaded. Click Save to publish.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to upload certificate PDF.',
        'error',
      );
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title: form.title,
        issuing_organization: form.issuing_organization,
        completion_date: form.completion_date,
        description: form.description,
        verification_url: form.verification_url || null,
        image_url: form.image_url || null,
        image_path: form.image_path || null,
        pdf_url: form.pdf_url || null,
        pdf_path: form.pdf_path || null,
        featured: form.featured,
        sort_order: Number(form.sort_order) || 0,
      };

      const isEditing = Boolean(editingId);
      const res = await fetch(
        isEditing ? `/api/admin/certificates/${editingId}` : '/api/admin/certificates',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not save certificate.');
      }

      const saved = data.certificate as CertificateItem;
      if (isEditing) {
        onChange(certificates.map((c) => (c.id === saved.id ? saved : c)));
        onNotify('Certificate updated and published.');
      } else {
        onChange([...certificates, saved]);
        onNotify('New certificate created and published.');
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Error saving certificate.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cert: CertificateItem) => {
    if (!window.confirm(`Delete certificate "${cert.title}"? This removes uploaded files too.`)) {
      return;
    }
    setDeletingId(cert.id);
    try {
      const res = await fetch(`/api/admin/certificates/${cert.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to delete certificate.');
      onChange(certificates.filter((c) => c.id !== cert.id));
      onNotify('Certificate deleted.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Could not delete certificate.',
        'error',
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            Certificates Manager
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Upload certificate images (JPG, PNG, WEBP) and PDFs. Saved certificates
            appear immediately on your public portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
        >
          <Plus className="h-4 w-4" />
          Upload New Certificate
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="glass-panel rounded-2xl border border-gold-500/40 p-6"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-zinc-950 dark:text-zinc-50">
              {editingId ? 'Edit Certificate' : 'Add New Certificate'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Certificate Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Cyber Job Simulation"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Issuing Organisation *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.issuing_organization}
                    onChange={(e) =>
                      setForm({ ...form, issuing_organization: e.target.value })
                    }
                    placeholder="e.g. Deloitte"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Completion Date
                  </label>
                  <input
                    type="text"
                    value={form.completion_date}
                    onChange={(e) =>
                      setForm({ ...form, completion_date: e.target.value })
                    }
                    placeholder="e.g. March 2026"
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Verification URL
                  </label>
                  <input
                    type="url"
                    value={form.verification_url}
                    onChange={(e) =>
                      setForm({ ...form, verification_url: e.target.value })
                    }
                    placeholder="https://forage.com/verify/..."
                    className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Certificate Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe skills learned or credential highlights..."
                  className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      <ImageIcon className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                      Certificate Image
                    </span>
                    {form.image_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, image_url: '', image_path: '' })
                        }
                        className="text-[11px] font-medium text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    JPG, PNG, or WEBP (max 10 MB)
                  </p>
                  <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImage
                      ? 'Uploading...'
                      : form.image_url
                        ? 'Replace Image'
                        : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingImage}
                      onChange={(e) => handleImageUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-dashed border-zinc-300 p-4 dark:border-zinc-700">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                      <FileText className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                      Certificate PDF
                    </span>
                    {form.pdf_url && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, pdf_url: '', pdf_path: '' })}
                        className="text-[11px] font-medium text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    PDF document (max 10 MB)
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingPdf
                        ? 'Uploading...'
                        : form.pdf_url
                          ? 'Replace PDF'
                          : 'Upload PDF'}
                      <input
                        type="file"
                        accept="application/pdf,.pdf"
                        className="hidden"
                        disabled={uploadingPdf}
                        onChange={(e) => handlePdfUpload(e.target.files?.[0])}
                      />
                    </label>
                    {form.pdf_url && (
                      <a
                        href={form.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-gold-700 hover:underline dark:text-gold-400"
                      >
                        View PDF
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 rounded accent-gold-500"
                  />
                  Featured on portfolio
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Order:
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Number(e.target.value) || 0 })
                    }
                    className="w-20 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-900"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5">
              <p className="mb-2 text-xs font-semibold tracking-wider text-gold-600 uppercase dark:text-gold-400">
                Live Card Preview
              </p>
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#0B0B0E]">
                <div className="relative aspect-[16/9] w-full bg-zinc-950">
                  {form.image_url ? (
                    <Image
                      src={form.image_url}
                      alt="Certificate preview"
                      fill
                      sizes="400px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-full flex-col justify-between p-5">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gold-400/30 bg-zinc-900 text-gold-400">
                        {form.pdf_url ? (
                          <FileText className="h-4 w-4" />
                        ) : (
                          <Award className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-gold-400 uppercase">
                          {form.issuing_organization || 'Issuing Organisation'}
                        </p>
                        <p className="mt-1 font-bold text-zinc-50">
                          {form.title || 'Certificate Title'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>{form.issuing_organization || 'Issuer'}</span>
                    <span>{form.completion_date || 'Date'}</span>
                  </div>
                  <h4 className="mt-1 font-bold text-zinc-950 dark:text-zinc-50">
                    {form.title || 'Certificate Title'}
                  </h4>
                  <p className="mt-1.5 line-clamp-3 text-xs text-zinc-600 dark:text-zinc-400">
                    {form.description || 'Certificate description preview...'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage || uploadingPdf}
              className="rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Save Changes'
                  : 'Create Certificate'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {certificates.map((cert) => (
          <div
            key={cert.id}
            className="glass-panel flex flex-col justify-between rounded-xl p-5"
          >
            <div className="flex gap-4">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
                {cert.image_url ? (
                  <Image
                    src={cert.image_url}
                    alt={cert.title}
                    fill
                    sizes="120px"
                    className="object-contain p-0.5"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gold-400">
                    {cert.pdf_url ? (
                      <FileText className="h-6 w-6" />
                    ) : (
                      <Award className="h-6 w-6" />
                    )}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-zinc-950 dark:text-zinc-50">
                  {cert.title}
                </h3>
                <p className="text-xs font-semibold text-gold-700 dark:text-gold-400">
                  {cert.issuing_organization}
                </p>
                {cert.completion_date && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                    <Calendar className="h-3 w-3" />
                    {cert.completion_date}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {cert.image_url && (
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      Image
                    </span>
                  )}
                  {cert.pdf_url && (
                    <span className="rounded bg-gold-500/15 px-1.5 py-0.5 text-[10px] font-medium text-gold-700 dark:text-gold-300">
                      PDF
                    </span>
                  )}
                  {cert.verification_url && (
                    <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                      Verified URL
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setPreviewCert(cert)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-gold-500/50 dark:border-zinc-800 dark:text-zinc-300"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => openEdit(cert)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:border-gold-500/50 dark:border-zinc-800 dark:text-zinc-300"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                disabled={deletingId === cert.id}
                onClick={() => handleDelete(cert)}
                className="inline-flex items-center gap-1 rounded-md border border-red-500/30 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deletingId === cert.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#111115]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div>
                <h4 className="font-bold text-zinc-950 dark:text-zinc-50">
                  {previewCert.title}
                </h4>
                <p className="text-xs text-gold-600 dark:text-gold-400">
                  {previewCert.issuing_organization}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="rounded-lg p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {previewCert.image_url && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <Image
                    src={previewCert.image_url}
                    alt={previewCert.title}
                    fill
                    sizes="750px"
                    className="object-contain"
                  />
                </div>
              )}
              {previewCert.pdf_url && (
                <iframe
                  src={previewCert.pdf_url}
                  title={`${previewCert.title} PDF`}
                  className="h-[50vh] w-full rounded-xl border border-zinc-200 dark:border-zinc-800"
                />
              )}
              {!previewCert.image_url && !previewCert.pdf_url && (
                <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
                  No image or PDF uploaded for this certificate yet.
                </p>
              )}
              {previewCert.description && (
                <p className="text-sm text-zinc-600 dark:text-zinc-300">
                  {previewCert.description}
                </p>
              )}
              {previewCert.verification_url && (
                <a
                  href={previewCert.verification_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 hover:underline dark:text-gold-400"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {previewCert.verification_url}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
