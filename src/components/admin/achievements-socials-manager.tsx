'use client';

import { useState, type FormEvent } from 'react';
import { Link2, Plus, Trash2, Trophy } from 'lucide-react';
import type { AchievementItem, SocialLinkItem } from '@/types/portfolio';

interface AchievementsSocialsManagerProps {
  achievements: AchievementItem[];
  socialLinks: SocialLinkItem[];
  onAchievementsChange: (next: AchievementItem[]) => void;
  onSocialsChange: (next: SocialLinkItem[]) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export function AchievementsSocialsManager({
  achievements,
  socialLinks,
  onAchievementsChange,
  onSocialsChange,
  onNotify,
}: AchievementsSocialsManagerProps) {
  const [achTitle, setAchTitle] = useState('');
  const [achOrg, setAchOrg] = useState('');
  const [achDate, setAchDate] = useState('');
  const [achCategory, setAchCategory] = useState('Achievement');
  const [achDesc, setAchDesc] = useState('');

  const [socialPlatform, setSocialPlatform] = useState('');
  const [socialLabel, setSocialLabel] = useState('');
  const [socialUrl, setSocialUrl] = useState('');

  const addAchievement = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/achievements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: achTitle,
          organization: achOrg,
          date_label: achDate,
          category: achCategory,
          description: achDesc,
          sort_order: achievements.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not add achievement.');
      onAchievementsChange([...achievements, data.achievement as AchievementItem]);
      setAchTitle('');
      setAchOrg('');
      setAchDate('');
      setAchDesc('');
      onNotify('Achievement added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  const deleteAchievement = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/achievements/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onAchievementsChange(achievements.filter((a) => a.id !== id));
      onNotify('Achievement deleted.');
    } catch {
      onNotify('Delete failed.', 'error');
    }
  };

  const addSocial = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/socials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: socialPlatform,
          label: socialLabel || socialPlatform,
          url: socialUrl,
          icon_name: socialPlatform.toLowerCase(),
          sort_order: socialLinks.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not add social link.');
      onSocialsChange([...socialLinks, data.socialLink as SocialLinkItem]);
      setSocialPlatform('');
      setSocialLabel('');
      setSocialUrl('');
      onNotify('Social link added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed.', 'error');
    }
  };

  const deleteSocial = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/socials/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onSocialsChange(socialLinks.filter((s) => s.id !== id));
      onNotify('Social link deleted.');
    } catch {
      onNotify('Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
          <Trophy className="h-5 w-5 text-gold-600 dark:text-gold-400" />
          Achievements &amp; Club Activities
        </h2>

        <form onSubmit={addAchievement} className="glass-panel space-y-3 rounded-xl p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              placeholder="Title *"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <input
              type="text"
              value={achOrg}
              onChange={(e) => setAchOrg(e.target.value)}
              placeholder="Organization / Event"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={achDate}
              onChange={(e) => setAchDate(e.target.value)}
              placeholder="Date / Period"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <input
              type="text"
              value={achCategory}
              onChange={(e) => setAchCategory(e.target.value)}
              placeholder="Category"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={achDesc}
              onChange={(e) => setAchDesc(e.target.value)}
              placeholder="Description"
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
            >
              <Plus className="h-4 w-4" />
              Add Achievement
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {achievements.map((item) => (
            <div
              key={item.id}
              className="glass-panel flex items-start justify-between gap-4 rounded-xl p-4"
            >
              <div>
                <p className="text-xs font-semibold text-gold-700 dark:text-gold-400">
                  {item.category} {item.date_label ? `· ${item.date_label}` : ''}
                </p>
                <p className="font-bold text-zinc-950 dark:text-zinc-50">{item.title}</p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {item.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteAchievement(item.id)}
                className="rounded-lg border border-red-500/30 p-2 text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
          <Link2 className="h-5 w-5 text-gold-600 dark:text-gold-400" />
          Social Media Links
        </h2>

        <form
          onSubmit={addSocial}
          className="glass-panel grid gap-3 rounded-xl p-4 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={socialPlatform}
            onChange={(e) => setSocialPlatform(e.target.value)}
            placeholder="Platform (e.g. X)"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
          <input
            type="text"
            value={socialLabel}
            onChange={(e) => setSocialLabel(e.target.value)}
            placeholder="Display label"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
          <input
            type="text"
            required
            value={socialUrl}
            onChange={(e) => setSocialUrl(e.target.value)}
            placeholder="https://... or mailto:..."
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
          >
            <Plus className="h-4 w-4" />
            Add Link
          </button>
        </form>

        <div className="space-y-2.5">
          {socialLinks.map((social) => (
            <div
              key={social.id}
              className="glass-panel flex items-center justify-between gap-4 rounded-xl p-4"
            >
              <div className="min-w-0">
                <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                  {social.platform}{' '}
                  <span className="font-normal text-zinc-500">({social.label})</span>
                </p>
                <p className="truncate text-xs text-gold-700 dark:text-gold-400">
                  {social.url}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteSocial(social.id)}
                className="rounded-lg border border-red-500/30 p-2 text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
