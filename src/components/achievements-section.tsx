'use client';

import { useState } from 'react';
import {
  Calendar,
  Download,
  Eye,
  FileText,
  Trophy,
  X,
} from 'lucide-react';
import type { AchievementItem, ProfileData } from '@/types/portfolio';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

export function AchievementsAndResumeSection({
  achievements,
  profile,
}: {
  achievements: AchievementItem[];
  profile: ProfileData;
}) {
  const [resumePreviewOpen, setResumePreviewOpen] = useState(false);

  return (
    <>
      {/* Achievements & Activities Section */}
      <section
        id="achievements"
        className="border-y border-zinc-200/80 bg-white/60 py-20 sm:py-24 dark:border-zinc-800/80 dark:bg-[#0D0D11]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="06 / Leadership & Recognition"
              title="Achievements & Activities"
              subtitle="Technical club involvement, competitions, and milestone recognitions."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {achievements.map((item) => (
              <Reveal key={item.id}>
                <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-6 transition-colors duration-200 hover:border-gold-500/45 dark:hover:border-gold-400/40">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-gold-500/30 bg-gold-500/8 px-2.5 py-1 text-xs font-semibold text-gold-700 dark:border-gold-400/30 dark:bg-gold-400/10 dark:text-gold-300">
                        <Trophy className="h-3.5 w-3.5" />
                        {item.category}
                      </span>
                      {item.date_label && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                          <Calendar className="h-3.5 w-3.5" />
                          {item.date_label}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-950 dark:text-zinc-50">
                      {item.title}
                    </h3>
                    {item.organization && (
                      <p className="mt-1 text-sm font-medium text-gold-700 dark:text-gold-400">
                        {item.organization}
                      </p>
                    )}
                    {item.description && (
                      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Resume Download & Preview Section */}
      <section id="resume" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="glass-panel rounded-2xl border-l-2 border-l-gold-500 p-8 sm:p-10 dark:border-l-gold-400">
              <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-[0.14em] text-gold-600 uppercase dark:text-gold-400">
                    07 / Curriculum Vitae
                  </p>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-zinc-50">
                    Download My Latest Resume
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                    Access a clean PDF copy outlining my academic standing in Electronics
                    &amp; Communication Engineering, technical stack, engineering builds,
                    and certifications.
                  </p>
                  {profile.resume_updated_at && (
                    <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                      Last updated:{' '}
                      {new Date(profile.resume_updated_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {profile.resume_pdf_url ? (
                    <>
                      <a
                        href={profile.resume_pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download="Mayoor_C_N_Resume.pdf"
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
                      >
                        <Download className="h-4 w-4" />
                        Download Resume PDF
                      </a>
                      <button
                        type="button"
                        onClick={() => setResumePreviewOpen(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-gold-500/60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-gold-400/60"
                      >
                        <Eye className="h-4 w-4" />
                        Preview PDF
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
                      >
                        <FileText className="h-4 w-4" />
                        Print / Save Summary
                      </button>
                      <a
                        href={`mailto:${profile.email}?subject=Resume%20Request`}
                        className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:border-gold-500/60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-gold-400/60"
                      >
                        Request PDF via Email
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Inline Resume PDF Preview Modal */}
      {resumePreviewOpen && profile.resume_pdf_url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resume PDF Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm"
          onClick={() => setResumePreviewOpen(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#111115]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-gold-600 dark:text-gold-400" />
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-zinc-950 dark:text-zinc-50">
                  {profile.full_name} — Curriculum Vitae
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={profile.resume_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <button
                  type="button"
                  onClick={() => setResumePreviewOpen(false)}
                  aria-label="Close resume preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <iframe
              src={profile.resume_pdf_url}
              title="Mayoor C N Resume PDF"
              className="h-[75vh] w-full bg-zinc-100 dark:bg-zinc-950"
            />
          </div>
        </div>
      )}
    </>
  );
}
