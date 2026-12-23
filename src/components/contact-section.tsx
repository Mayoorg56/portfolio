'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { ProfileData, SocialLinkItem } from '@/types/portfolio';
import { GitHubIcon, LinkedInIcon } from './brand-icons';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

function SocialIcon({ name }: { name: string }) {
  const lower = name.toLowerCase();
  if (lower.includes('linkedin')) return <LinkedInIcon className="h-4 w-4" />;
  if (lower.includes('github')) return <GitHubIcon className="h-4 w-4" />;
  if (lower.includes('mail') || lower.includes('email')) return <Mail className="h-4 w-4" />;
  return <ExternalLink className="h-4 w-4" />;
}

export function ContactSection({
  profile,
  socialLinks,
}: {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  return (
    <section
      id="contact"
      className="border-t border-zinc-200/80 bg-white/60 py-20 sm:py-24 dark:border-zinc-800/80 dark:bg-[#0D0D11]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="08 / Direct Contact"
            title="Get in Touch"
            subtitle="Available for engineering internships, technical collaborations, and web development engagements."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Left: Direct Contact Details */}
          <Reveal>
            <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase dark:text-gold-400">
                    Direct Email
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${profile.email}`}
                      className="text-base font-semibold text-zinc-950 transition-colors hover:text-gold-700 dark:text-zinc-100 dark:hover:text-gold-300"
                    >
                      {profile.email}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-gold-500/50 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:text-gold-300"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {profile.show_phone_publicly && profile.phone && (
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase dark:text-gold-400">
                      Phone
                    </p>
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                      className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-gold-700 dark:text-zinc-300"
                    >
                      <Phone className="h-4 w-4 text-gold-600 dark:text-gold-400" />
                      {profile.phone}
                    </a>
                  </div>
                )}

                {profile.location && (
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase dark:text-gold-400">
                      Location
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                      <MapPin className="h-4 w-4 shrink-0 text-gold-600 dark:text-gold-400" />
                      {profile.location}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
                >
                  <Mail className="h-4 w-4" />
                  Email Directly
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right: Social Profiles */}
          <Reveal>
            <div className="glass-panel flex h-full flex-col rounded-2xl p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase dark:text-gold-400">
                Professional Profiles
              </p>
              <div className="mt-4 space-y-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={
                      social.url.startsWith('mailto:')
                        ? undefined
                        : 'noopener noreferrer'
                    }
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3.5 text-sm transition-colors duration-200 hover:border-gold-500/50 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-gold-400/50"
                  >
                    <span className="inline-flex items-center gap-3 font-semibold text-zinc-900 dark:text-zinc-100">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gold-500/25 bg-gold-500/10 text-gold-700 dark:text-gold-400">
                        <SocialIcon name={social.icon_name || social.platform} />
                      </span>
                      <span>
                        <span className="block text-sm">{social.platform}</span>
                        <span className="block max-w-[260px] truncate text-xs font-normal text-zinc-500 dark:text-zinc-400">
                          {social.label}
                        </span>
                      </span>
                    </span>
                    <ExternalLink className="h-4 w-4 text-zinc-400" />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
