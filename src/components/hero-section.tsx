import Image from 'next/image';
import {
  ArrowRight,
  Download,
  FileText,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import type { ProfileData, SocialLinkItem } from '@/types/portfolio';

interface HeroSectionProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
  stats: {
    projects: number;
    certificates: number;
    skills: number;
  };
}

export function HeroSection({ profile, socialLinks, stats }: HeroSectionProps) {
  const initials = profile.full_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <section
      id="home"
      className="border-b border-zinc-200/80 py-16 sm:py-24 dark:border-zinc-800/80"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left: Executive Introduction */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-md border border-gold-500/35 bg-gold-500/8 px-3 py-1.5 text-xs font-medium tracking-wide text-gold-700 dark:border-gold-400/30 dark:bg-gold-400/10 dark:text-gold-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-600 dark:bg-gold-400" />
              <span>{profile.availability_badge}</span>
            </div>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1] dark:text-zinc-50">
              {profile.full_name}
            </h1>

            <p className="mt-4 text-lg font-medium text-gold-700 sm:text-xl dark:text-gold-300">
              {profile.headline}
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              {profile.tagline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {profile.location && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                  {profile.location}
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                St Aloysius School of Engineering
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
              >
                Contact Me
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition-colors duration-200 hover:border-gold-500/70 hover:text-gold-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-gold-400/60 dark:hover:text-gold-300"
              >
                View Projects
              </a>

              {profile.resume_pdf_url ? (
                <a
                  href={profile.resume_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-lg border border-gold-500/40 bg-gold-500/10 px-4 py-3 text-sm font-semibold text-gold-700 transition-colors duration-200 hover:bg-gold-500/20 dark:border-gold-400/35 dark:text-gold-300"
                >
                  <Download className="h-4 w-4" />
                  Download Resume
                </a>
              ) : (
                <a
                  href="#resume"
                  className="inline-flex items-center gap-2 rounded-lg px-3.5 py-3 text-sm font-medium text-zinc-600 transition-colors duration-200 hover:text-gold-700 dark:text-zinc-400 dark:hover:text-gold-300"
                >
                  <FileText className="h-4 w-4" />
                  Curriculum Vitae
                </a>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-zinc-200/80 pt-6 dark:border-zinc-800/80">
                {socialLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target={item.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={item.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    className="inline-flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors duration-200 hover:border-gold-500/50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-gold-400/50 dark:hover:text-gold-300"
                  >
                    <span className="font-semibold text-gold-700 dark:text-gold-400">
                      {item.platform}
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-700">|</span>
                    <span className="max-w-[190px] truncate text-zinc-600 dark:text-zinc-400">
                      {item.label}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right: Executive Portrait & Key Figures */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-zinc-200 border-t-2 border-t-gold-500 bg-white p-6 dark:border-zinc-800 dark:border-t-gold-400 dark:bg-[#111115]">
              <div className="relative mx-auto aspect-square max-w-[280px] overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
                {profile.profile_image_url ? (
                  <Image
                    src={profile.profile_image_url}
                    alt={`${profile.full_name} portrait`}
                    fill
                    sizes="280px"
                    className="object-cover object-top"
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-gold-500/40 bg-zinc-950 font-[family-name:var(--font-display)] text-2xl font-bold tracking-wider text-gold-400">
                      {initials || 'MCN'}
                    </div>
                    <p className="mt-4 text-xs font-semibold tracking-widest text-zinc-700 uppercase dark:text-zinc-300">
                      {profile.full_name}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 grid grid-cols-3 divide-x divide-zinc-200 rounded-xl border border-zinc-200 bg-zinc-50 py-3.5 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="px-3 text-center">
                  <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 tabular-nums dark:text-zinc-50">
                    {stats.projects}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                    Projects
                  </p>
                </div>

                <div className="px-3 text-center">
                  <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-gold-600 tabular-nums dark:text-gold-400">
                    {stats.certificates}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                    Certificates
                  </p>
                </div>

                <div className="px-3 text-center">
                  <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 tabular-nums dark:text-zinc-50">
                    {stats.skills}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
                    Skills
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
