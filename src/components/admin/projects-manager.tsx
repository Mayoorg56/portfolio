'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { FolderKanban, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { uploadPortfolioAsset } from '@/lib/upload-client';
import type { ProjectItem } from '@/types/portfolio';

interface ProjectsManagerProps {
  projects: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

interface ProjectForm {
  title: string;
  subtitle: string;
  description: string;
  technologiesInput: string;
  image_url: string;
  image_path: string;
  live_url: string;
  repo_url: string;
  featured: boolean;
  sort_order: number;
}

const EMPTY_PROJECT: ProjectForm = {
  title: '',
  subtitle: '',
  description: '',
  technologiesInput: '',
  image_url: '',
  image_path: '',
  live_url: '',
  repo_url: '',
  featured: true,
  sort_order: 0,
};

export function ProjectsManager({
  projects,
  onChange,
  onNotify,
}: ProjectsManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectForm>(EMPTY_PROJECT);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PROJECT, sort_order: projects.length + 1 });
    setFormOpen(true);
  };

  const openEdit = (p: ProjectItem) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      subtitle: p.subtitle || '',
      description: p.description,
      technologiesInput: p.technologies.join(', '),
      image_url: p.image_url || '',
      image_path: p.image_path || '',
      live_url: p.live_url || '',
      repo_url: p.repo_url || '',
      featured: p.featured,
      sort_order: p.sort_order,
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const uploaded = await uploadPortfolioAsset(
        file,
        'project-image',
        form.image_path || undefined,
      );
      setForm((prev) => ({
        ...prev,
        image_url: uploaded.url,
        image_path: uploaded.path,
      }));
      onNotify('Project cover image uploaded. Save project to apply.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Image upload failed.',
        'error',
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        description: form.description,
        technologies: form.technologiesInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        image_url: form.image_url || null,
        image_path: form.image_path || null,
        live_url: form.live_url || null,
        repo_url: form.repo_url || null,
        featured: form.featured,
        sort_order: Number(form.sort_order) || 0,
      };

      const isEdit = Boolean(editingId);
      const res = await fetch(
        isEdit ? `/api/admin/projects/${editingId}` : '/api/admin/projects',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not save project.');

      const saved = data.project as ProjectItem;
      if (isEdit) {
        onChange(projects.map((p) => (p.id === saved.id ? saved : p)));
        onNotify('Project updated.');
      } else {
        onChange([...projects, saved]);
        onNotify('Project created.');
      }
      setFormOpen(false);
      setEditingId(null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: ProjectItem) => {
    if (!window.confirm(`Delete project "${p.title}"?`)) return;
    try {
      const res = await fetch(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Delete failed.');
      onChange(projects.filter((item) => item.id !== p.id));
      onNotify('Project deleted.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            Projects Manager
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Add projects, upload screenshots, update tech stacks, and link GitHub or
            live demos.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSave}
          className="glass-panel space-y-4 rounded-2xl border border-gold-500/40 p-6"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <h3 className="font-bold text-zinc-950 dark:text-zinc-50">
              {editingId ? 'Edit Project' : 'New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Subtitle / Category
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.technologiesInput}
                onChange={(e) =>
                  setForm({ ...form, technologiesInput: e.target.value })
                }
                placeholder="HTML, CSS, JavaScript"
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.live_url}
                onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                placeholder="https://..."
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                GitHub Repo URL
              </label>
              <input
                type="url"
                value={form.repo_url}
                onChange={(e) => setForm({ ...form, repo_url: e.target.value })}
                placeholder="https://github.com/..."
                className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700">
              <Upload className="h-3.5 w-3.5" />
              {uploadingImage ? 'Uploading...' : 'Upload Project Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploadingImage}
                onChange={(e) => handleImageUpload(e.target.files?.[0])}
              />
            </label>

            {form.image_url && (
              <button
                type="button"
                onClick={() => setForm({ ...form, image_url: '', image_path: '' })}
                className="text-xs text-red-500 hover:underline"
              >
                Remove image
              </button>
            )}

            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 accent-gold-500"
              />
              Featured
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              Order:
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  setForm({ ...form, sort_order: Number(e.target.value) || 0 })
                }
                className="w-20 rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-900"
              />
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg px-4 py-2 text-sm text-zinc-600 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="rounded-lg bg-zinc-950 px-5 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
            >
              {saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => (
          <div key={p.id} className="glass-panel flex flex-col justify-between rounded-xl p-5">
            <div className="flex gap-4">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
                {p.image_url ? (
                  <Image
                    src={p.image_url}
                    alt={p.title}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-gold-400">
                    <FolderKanban className="h-6 w-6" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-zinc-950 dark:text-zinc-50">
                  {p.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                  {p.description}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-zinc-800"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
                className="inline-flex items-center gap-1 rounded-md border border-red-500/30 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
