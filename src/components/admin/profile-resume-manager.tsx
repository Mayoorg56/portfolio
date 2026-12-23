'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { FileText, Save, Trash2, Upload, User } from 'lucide-react';
import { uploadPortfolioAsset } from '@/lib/upload-client';
import type { ProfileData } from '@/types/portfolio';

interface ProfileResumeManagerProps {
  profile: ProfileData;
  onChange: (next: ProfileData) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export function ProfileResumeManager({
  profile,
  onChange,
  onNotify,
}: ProfileResumeManagerProps) {
  const [form, setForm] = useState<ProfileData>(profile);
  const [languagesInput, setLanguagesInput] = useState(profile.languages.join(', '));
  const [interestsInput, setInterestsInput] = useState(profile.interests.join(', '));
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadPortfolioAsset(
        file,
        'profile-image',
        form.profile_image_path,
      );
      const next = {
        ...form,
        profile_image_url: uploaded.url,
        profile_image_path: uploaded.path,
      };
      setForm(next);
      onNotify('Profile photo uploaded. Click Save Profile & Resume to publish.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to upload profile photo.',
        'error',
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResumeUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingResume(true);
    try {
      const uploaded = await uploadPortfolioAsset(
        file,
        'resume-pdf',
        form.resume_pdf_path,
      );
      const next = {
        ...form,
        resume_pdf_url: uploaded.url,
        resume_pdf_path: uploaded.path,
      };
      setForm(next);
      onNotify('Resume PDF uploaded. Click Save Profile & Resume to publish.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Failed to upload resume PDF.',
        'error',
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...form,
        languages: languagesInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        interests: interestsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not update profile.');

      const updated = data.profile as ProfileData;
      setForm(updated);
      setLanguagesInput(updated.languages.join(', '));
      setInterestsInput(updated.interests.join(', '));
      onChange(updated);
      onNotify('Profile, About Me, and Resume settings saved.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            Profile, About Me &amp; Resume PDF
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Update your introduction, portrait, career objective, and downloadable PDF
            resume.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingPhoto || uploadingResume}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile & Resume'}
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-zinc-50">
            <User className="h-4 w-4 text-gold-600 dark:text-gold-400" />
            Profile Picture
          </h3>
          <div className="mt-4 flex items-center gap-5">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
              {form.profile_image_url ? (
                <Image
                  src={form.profile_image_url}
                  alt="Profile preview"
                  fill
                  sizes="96px"
                  className="object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-base font-bold text-gold-600 dark:text-gold-400">
                  MCN
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                <Upload className="h-3.5 w-3.5" />
                {uploadingPhoto ? 'Uploading...' : 'Upload New Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploadingPhoto}
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                />
              </label>
              {form.profile_image_url && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      profile_image_url: null,
                      profile_image_path: null,
                    })
                  }
                  className="block text-xs font-medium text-red-500 hover:underline"
                >
                  Remove photo
                </button>
              )}
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                JPG, PNG, or WEBP up to 5 MB.
              </p>
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6">
          <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950 dark:text-zinc-50">
            <FileText className="h-4 w-4 text-gold-600 dark:text-gold-400" />
            Latest Resume PDF
          </h3>
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700">
                <Upload className="h-3.5 w-3.5" />
                {uploadingResume
                  ? 'Uploading...'
                  : form.resume_pdf_url
                    ? 'Replace Resume PDF'
                    : 'Upload Resume PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  disabled={uploadingResume}
                  onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                />
              </label>

              {form.resume_pdf_url && (
                <>
                  <a
                    href={form.resume_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-gold-500/35 bg-gold-500/10 px-3 py-2 text-xs font-semibold text-gold-700 dark:text-gold-300"
                  >
                    Open Current PDF
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        resume_pdf_url: null,
                        resume_pdf_path: null,
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs text-red-500 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {form.resume_pdf_url
                ? 'Resume PDF is attached. Click Save Profile & Resume to persist.'
                : 'No Resume PDF uploaded yet. Upload a PDF (up to 10 MB).'}
            </p>
          </div>
        </div>
      </div>

      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Availability Badge
            </label>
            <input
              type="text"
              value={form.availability_badge}
              onChange={(e) => setForm({ ...form, availability_badge: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Headline *
          </label>
          <input
            type="text"
            required
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Hero Tagline
          </label>
          <textarea
            rows={2}
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            About Me Summary
          </label>
          <textarea
            rows={4}
            value={form.about_summary}
            onChange={(e) => setForm({ ...form, about_summary: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Career Objective
          </label>
          <textarea
            rows={3}
            value={form.career_objective}
            onChange={(e) => setForm({ ...form, career_objective: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Email
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Phone
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          <input
            type="checkbox"
            checked={form.show_phone_publicly}
            onChange={(e) =>
              setForm({ ...form, show_phone_publicly: e.target.checked })
            }
            className="h-4 w-4 rounded accent-gold-500"
          />
          Display phone number publicly in Contact section
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Languages (comma-separated)
            </label>
            <input
              type="text"
              value={languagesInput}
              onChange={(e) => setLanguagesInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Interests (comma-separated)
            </label>
            <input
              type="text"
              value={interestsInput}
              onChange={(e) => setInterestsInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
