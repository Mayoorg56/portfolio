'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Database,
  ExternalLink,
  FolderKanban,
  LogOut,
  Trophy,
  User,
  Wrench,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { ThemeToggle } from '@/components/theme-provider';
import type { PortfolioData } from '@/types/portfolio';
import { AchievementsSocialsManager } from './achievements-socials-manager';
import { CertificatesManager } from './certificates-manager';
import { ProfileResumeManager } from './profile-resume-manager';
import { ProjectsManager } from './projects-manager';
import { SkillsEducationManager } from './skills-education-manager';

type AdminTab =
  | 'certificates'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'achievements';

interface AdminDashboardClientProps {
  initialData: PortfolioData;
  adminEmail: string;
  tablesReady: boolean;
  bucketReady: boolean;
}

export function AdminDashboardClient({
  initialData,
  adminEmail,
  tablesReady,
  bucketReady,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('certificates');
  const [data, setData] = useState<PortfolioData>(initialData);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const handleSeedResumeData = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/admin/seed', { method: 'POST' });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload?.error || 'Failed to populate resume data.');

      const refreshedRes = await fetch('/api/portfolio');
      if (refreshedRes.ok) {
        const refreshed = (await refreshedRes.json()) as PortfolioData;
        setData(refreshed);
      }
      notify('Initial resume data populated into Supabase.');
      router.refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Seed failed.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Award; count?: number }> = [
    {
      id: 'certificates',
      label: 'Certificates',
      icon: Award,
      count: data.certificates.length,
    },
    { id: 'profile', label: 'About & Resume', icon: User },
    {
      id: 'projects',
      label: 'Projects',
      icon: FolderKanban,
      count: data.projects.length,
    },
    {
      id: 'skills',
      label: 'Skills & Education',
      icon: Wrench,
      count: data.skills.length,
    },
    {
      id: 'achievements',
      label: 'Achievements & Socials',
      icon: Trophy,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#09090B]">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#FAF9F6]/92 backdrop-blur-md dark:border-zinc-800 dark:bg-[#09090B]/92">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gold-500/40 bg-zinc-950 text-xs font-bold text-gold-400">
              MCN
            </span>
            <div>
              <h1 className="font-[family-name:var(--font-display)] text-sm font-bold text-zinc-950 sm:text-base dark:text-zinc-50">
                Portfolio Admin Studio
              </h1>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Signed in as {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-gold-500/60 hover:text-gold-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:text-gold-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 dark:bg-zinc-900 dark:border dark:border-zinc-800"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="glass-panel mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
              <Database className="h-4 w-4 text-gold-600 dark:text-gold-400" />
              Database:{' '}
              <strong
                className={
                  tablesReady
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }
              >
                {tablesReady ? 'Connected' : 'Run supabase/schema.sql'}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
              <CheckCircle2 className="h-4 w-4 text-gold-600 dark:text-gold-400" />
              Storage Bucket:{' '}
              <strong
                className={
                  bucketReady
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }
              >
                {bucketReady ? 'portfolio-assets Ready' : 'Needs Creation'}
              </strong>
            </span>
          </div>

          <button
            type="button"
            disabled={seeding || !tablesReady}
            onClick={handleSeedResumeData}
            className="rounded-lg border border-gold-500/35 bg-gold-500/10 px-3.5 py-1.5 text-xs font-semibold text-gold-700 transition-colors hover:bg-gold-500/20 disabled:opacity-50 dark:text-gold-300"
          >
            {seeding ? 'Populating...' : 'Populate Initial Resume Data (If Empty)'}
          </button>
        </div>

        {toast && (
          <div
            role="status"
            className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
              toast.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
            }`}
          >
            {toast.text}
          </div>
        )}

        <div className="mb-8 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-gold-400 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:border-gold-500/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                      active
                        ? 'bg-white/20 text-white dark:bg-zinc-950/15 dark:text-zinc-950'
                        : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'certificates' && (
          <CertificatesManager
            certificates={data.certificates}
            onChange={(certificates) => setData((prev) => ({ ...prev, certificates }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileResumeManager
            profile={data.profile}
            onChange={(profile) => setData((prev) => ({ ...prev, profile }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsManager
            projects={data.projects}
            onChange={(projects) => setData((prev) => ({ ...prev, projects }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'skills' && (
          <SkillsEducationManager
            skills={data.skills}
            education={data.education}
            onSkillsChange={(skills) => setData((prev) => ({ ...prev, skills }))}
            onEducationChange={(education) => setData((prev) => ({ ...prev, education }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsSocialsManager
            achievements={data.achievements}
            socialLinks={data.socialLinks}
            onAchievementsChange={(achievements) =>
              setData((prev) => ({ ...prev, achievements }))
            }
            onSocialsChange={(socialLinks) => setData((prev) => ({ ...prev, socialLinks }))}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}
