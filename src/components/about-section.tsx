import {
  Camera,
  Compass,
  GraduationCap,
  Languages,
  MapPin,
  Music,
  Target,
  User,
} from 'lucide-react';
import type { EducationItem, ProfileData } from '@/types/portfolio';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

export function AboutAndEducationSection({
  profile,
  education,
}: {
  profile: ProfileData;
  education: EducationItem[];
}) {
  return (
    <>
      {/* About Me Section */}
      <section id="about" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="01 / Executive Summary"
              title="About Me"
              subtitle="Grounded in Electronics and Communication Engineering with practical execution across web development, AI tools, and business thinking."
            />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
                <div>
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    <User className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                    <span>Profile Overview</span>
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {profile.about_summary}
                  </p>
                </div>

                {profile.career_objective && (
                  <div className="mt-6 rounded-xl border border-zinc-200 border-l-2 border-l-gold-500 bg-zinc-50 p-5 dark:border-zinc-800 dark:border-l-gold-400 dark:bg-zinc-900/60">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-gold-700 uppercase dark:text-gold-400">
                      <Target className="h-3.5 w-3.5" />
                      <span>Career Objective</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {profile.career_objective}
                    </p>
                  </div>
                )}
              </div>
            </Reveal>

            <Reveal className="lg:col-span-5">
              <div className="flex h-full flex-col gap-6">
                {/* Languages Card */}
                <div className="glass-panel rounded-2xl p-6">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    <Languages className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                    <span>Languages</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profile.languages.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-sm font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Interests Card */}
                <div className="glass-panel flex-1 rounded-2xl p-6">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-zinc-950 dark:text-zinc-100">
                    <Compass className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                    <span>Interests &amp; Pursuits</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profile.interests.map((interest) => {
                      const lower = interest.toLowerCase();
                      const Icon =
                        lower.includes('music') || lower.includes('flut')
                          ? Music
                          : lower.includes('photo')
                            ? Camera
                            : Compass;
                      return (
                        <span
                          key={interest}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/25 bg-gold-500/8 px-3.5 py-1.5 text-sm font-medium text-zinc-800 dark:border-gold-400/25 dark:bg-gold-400/8 dark:text-gold-200"
                        >
                          <Icon className="h-3.5 w-3.5 text-gold-600 dark:text-gold-400" />
                          {interest}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Education Section */}
      <section
        id="education"
        className="border-y border-zinc-200/80 bg-white/60 py-20 sm:py-24 dark:border-zinc-800/80 dark:bg-[#0D0D11]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              eyebrow="02 / Academic Credentials"
              title="Education"
              subtitle="Formal academic background across undergraduate engineering, pre-university, and secondary studies."
            />
          </Reveal>

          <div className="relative mt-12 space-y-5 before:absolute before:top-4 before:bottom-4 before:left-5 before:hidden before:w-px before:bg-zinc-200 md:before:block dark:before:bg-zinc-800">
            {education.map((edu) => (
              <Reveal key={edu.id}>
                <div className="relative md:pl-14">
                  <span className="absolute top-6 left-3.5 hidden h-3 w-3 rounded-full border-2 border-gold-600 bg-[#FAF9F6] md:block dark:border-gold-400 dark:bg-[#09090B]" />

                  <div className="glass-panel rounded-2xl p-6 transition-colors duration-200 hover:border-gold-500/45 dark:hover:border-gold-400/40">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-gold-500/30 bg-gold-500/8 px-2.5 py-1 text-xs font-semibold text-gold-700 tabular-nums dark:border-gold-400/30 dark:bg-gold-400/10 dark:text-gold-300">
                            <GraduationCap className="h-3.5 w-3.5" />
                            {edu.period}
                          </span>
                          {edu.grade_or_status && (
                            <span className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                              {edu.grade_or_status}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-950 dark:text-zinc-50">
                          {edu.degree}
                          {edu.field_of_study ? ` — ${edu.field_of_study}` : ''}
                        </h3>
                        <p className="mt-1 text-base font-medium text-zinc-700 dark:text-zinc-300">
                          {edu.institution}
                        </p>
                      </div>

                      {edu.location && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                          <MapPin className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                          {edu.location}
                        </span>
                      )}
                    </div>

                    {edu.description && (
                      <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
