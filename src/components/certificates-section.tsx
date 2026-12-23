'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Building2,
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ImageIcon,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CertificateItem } from '@/types/portfolio';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

export function CertificatesSection({
  certificates,
}: {
  certificates: CertificateItem[];
}) {
  const [query, setQuery] = useState('');
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [viewerTab, setViewerTab] = useState<'image' | 'pdf'>('image');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return certificates;
    return certificates.filter(
      (cert) =>
        cert.title.toLowerCase().includes(q) ||
        cert.issuing_organization.toLowerCase().includes(q) ||
        cert.description.toLowerCase().includes(q),
    );
  }, [certificates, query]);

  useEffect(() => {
    if (!activeCert) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activeCert]);

  const openModal = (cert: CertificateItem) => {
    setActiveCert(cert);
    if (cert.image_url) {
      setViewerTab('image');
    } else if (cert.pdf_url) {
      setViewerTab('pdf');
    } else {
      setViewerTab('image');
    }
  };

  return (
    <section id="certifications" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="05 / Verified Credentials"
              title="Certifications & Training"
              subtitle="Select any credential to inspect the enlarged certificate preview, embedded PDF, or issuing organization verification link."
            />

            {certificates.length > 0 && (
              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter certifications..."
                  aria-label="Filter certifications"
                  className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>
            )}
          </div>
        </Reveal>

        {filtered.length === 0 ? (
          <div className="glass-panel mt-10 rounded-2xl p-10 text-center">
            <Award className="mx-auto h-8 w-8 text-gold-600 dark:text-gold-400" />
            <p className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {certificates.length === 0
                ? 'No certificates added yet'
                : 'No certificates match your filter'}
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {certificates.length === 0
                ? 'Additional certifications will appear here soon.'
                : 'Clear the search input to view all certifications.'}
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {filtered.map((cert) => (
              <Reveal key={cert.id}>
                <article className="glass-panel group flex h-full flex-col overflow-hidden rounded-2xl transition-colors duration-200 hover:border-gold-500/50 dark:hover:border-gold-400/45">
                  <button
                    type="button"
                    onClick={() => openModal(cert)}
                    className="relative block aspect-[16/9] w-full overflow-hidden border-b border-zinc-200/80 bg-zinc-950 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 dark:border-zinc-800"
                    aria-label={`Preview certificate ${cert.title}`}
                  >
                    {cert.image_url ? (
                      <Image
                        src={cert.image_url}
                        alt={`${cert.title} certificate`}
                        fill
                        sizes="(max-width: 768px) 100vw, 540px"
                        className="bg-zinc-950 object-contain p-1.5"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col justify-between p-6">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gold-400/35 bg-zinc-900 text-gold-400">
                            {cert.pdf_url ? (
                              <FileText className="h-5 w-5" />
                            ) : (
                              <Award className="h-5 w-5" />
                            )}
                          </span>
                          <span className="rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                            {cert.pdf_url ? 'PDF Document Attached' : 'Credential Record'}
                          </span>
                        </div>

                        <div>
                          <p className="text-xs font-semibold tracking-wider text-gold-400 uppercase">
                            {cert.issuing_organization}
                          </p>
                          <p className="mt-1 line-clamp-2 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-50">
                            {cert.title}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Subtle Preview Hover Bar */}
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/0 opacity-0 transition-opacity duration-200 group-hover:bg-zinc-950/55 group-hover:opacity-100">
                      <span className="inline-flex items-center gap-2 rounded-lg border border-gold-400/40 bg-zinc-950 px-4 py-2 text-xs font-semibold text-gold-300">
                        <Eye className="h-3.5 w-3.5" />
                        {cert.pdf_url && !cert.image_url
                          ? 'Open PDF Preview'
                          : 'View Certificate'}
                      </span>
                    </div>

                    {/* Media Status Badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {cert.image_url && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-950/85 px-2 py-0.5 text-[10px] font-semibold text-zinc-100">
                          <ImageIcon className="h-3 w-3 text-gold-400" />
                          Image
                        </span>
                      )}
                      {cert.pdf_url && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-zinc-950/85 px-2 py-0.5 text-[10px] font-semibold text-gold-300">
                          <FileText className="h-3 w-3" />
                          PDF
                        </span>
                      )}
                      {cert.verification_url && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-950/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          Verified
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-gold-700 dark:text-gold-400">
                        <Building2 className="h-3.5 w-3.5" />
                        {cert.issuing_organization}
                      </span>
                      {cert.completion_date && (
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar className="h-3.5 w-3.5" />
                          {cert.completion_date}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-950 dark:text-zinc-50">
                      {cert.title}
                    </h3>

                    {cert.description && (
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {cert.description}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
                      <button
                        type="button"
                        onClick={() => openModal(cert)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>

                      {cert.pdf_url && (
                        <a
                          href={cert.pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-gold-500/60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-gold-400/60"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Open PDF
                        </a>
                      )}

                      {cert.verification_url && (
                        <a
                          href={cert.verification_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/35 bg-gold-500/8 px-3.5 py-2 text-xs font-semibold text-gold-700 transition-colors hover:bg-gold-500/15 dark:border-gold-400/30 dark:text-gold-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Verify Credential
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox & PDF Preview Modal */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveCert(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-[#111115]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div>
                <p className="text-xs font-semibold tracking-wider text-gold-600 uppercase dark:text-gold-400">
                  {activeCert.issuing_organization}
                  {activeCert.completion_date ? ` · ${activeCert.completion_date}` : ''}
                </p>
                <h3
                  id="certificate-modal-title"
                  className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-950 dark:text-zinc-50"
                >
                  {activeCert.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeCert.image_url && activeCert.pdf_url && (
              <div className="flex items-center gap-2 border-b border-zinc-200 bg-zinc-50 px-6 py-2.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                <button
                  type="button"
                  onClick={() => setViewerTab('image')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewerTab === 'image'
                      ? 'bg-zinc-950 text-white dark:bg-gold-400 dark:text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  Certificate Image
                </button>
                <button
                  type="button"
                  onClick={() => setViewerTab('pdf')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewerTab === 'pdf'
                      ? 'bg-zinc-950 text-white dark:bg-gold-400 dark:text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  PDF Document
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6">
              {viewerTab === 'image' && activeCert.image_url ? (
                <div className="relative mx-auto aspect-[16/11] w-full overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
                  <Image
                    src={activeCert.image_url}
                    alt={`${activeCert.title} full preview`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 850px"
                    className="object-contain"
                  />
                </div>
              ) : viewerTab === 'pdf' && activeCert.pdf_url ? (
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
                  <iframe
                    src={activeCert.pdf_url}
                    title={`${activeCert.title} PDF`}
                    className="h-[58vh] w-full"
                  />
                </div>
              ) : activeCert.pdf_url ? (
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
                  <iframe
                    src={activeCert.pdf_url}
                    title={`${activeCert.title} PDF`}
                    className="h-[58vh] w-full"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
                  <Award className="h-10 w-10 text-gold-600 dark:text-gold-400" />
                  <p className="mt-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    Credential Record
                  </p>
                  <p className="mt-1 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
                    Document preview is not attached for this record; credential details
                    are listed below.
                  </p>
                </div>
              )}

              {activeCert.description && (
                <p className="mt-5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                  {activeCert.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
              <div className="flex flex-wrap items-center gap-2.5">
                {activeCert.pdf_url && (
                  <a
                    href={activeCert.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Open / Download PDF
                  </a>
                )}
                {activeCert.image_url && (
                  <a
                    href={activeCert.image_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 hover:border-gold-500/50 dark:border-zinc-700 dark:text-zinc-200"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Image
                  </a>
                )}
                {activeCert.verification_url && (
                  <a
                    href={activeCert.verification_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gold-500/35 bg-gold-500/10 px-4 py-2 text-xs font-semibold text-gold-700 hover:bg-gold-500/20 dark:text-gold-300"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Verify Credential URL
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveCert(null)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
