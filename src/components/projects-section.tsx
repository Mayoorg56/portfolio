import Image from 'next/image';
import { ExternalLink, FolderKanban } from 'lucide-react';
import type { ProjectItem } from '@/types/portfolio';
import { GitHubIcon } from './brand-icons';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

function getRepoLinkLabel(url: string): string {
  const profileMatch = /^https?:\/\/(?:www\.)?github\.com\/([^/?#]+)\/?$/i.exec(
    url.trim(),
  );
  if (profileMatch) {
    return `GitHub · ${profileMatch[1]}`;
  }
  return 'Source Code';
}

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  return (
    <section
      id="projects"
      className="border-y border-zinc-200/80 bg-white/60 py-20 sm:py-24 dark:border-zinc-800/80 dark:bg-[#0D0D11]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            eyebrow="04 / Selected Work"
            title="Engineering & Web Projects"
            subtitle="Practical software and web solutions built for campus operations, business clients, and personal presentation."
          />
        </Reveal>

        <div
          className={`mt-12 grid gap-6 md:grid-cols-2 ${
            projects.length === 4 ? '' : 'lg:grid-cols-3'
          }`}
        >
          {projects.map((project, index) => (
            <Reveal key={project.id}>
              <article className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl transition-colors duration-200 hover:border-gold-500/50 dark:hover:border-gold-400/45">
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-zinc-200/80 bg-zinc-950 dark:border-zinc-800">
                  {project.image_url ? (
                    <Image
                      src={project.image_url}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 380px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between p-6">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gold-400/30 bg-zinc-900 text-gold-400">
                          <FolderKanban className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-semibold tracking-widest text-gold-400/80 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div>
                        <p className="line-clamp-1 font-[family-name:var(--font-display)] text-base font-semibold text-zinc-100">
                          {project.title}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-400">
                          {project.subtitle || 'Project Summary'}
                        </p>
                      </div>
                    </div>
                  )}

                  {project.featured && (
                    <span className="absolute top-3 left-3 rounded-md border border-gold-400/40 bg-zinc-950/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-gold-300 uppercase">
                      Featured
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  {project.subtitle && (
                    <p className="text-xs font-semibold tracking-wide text-gold-600 uppercase dark:text-gold-400">
                      {project.subtitle}
                    </p>
                  )}
                  <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-bold text-zinc-950 dark:text-zinc-50">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {project.description}
                  </p>

                  {project.technologies.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {(project.live_url || project.repo_url) && (
                    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-zinc-200/80 pt-4 dark:border-zinc-800">
                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live Demo
                        </a>
                      )}
                      {project.repo_url && (
                        <a
                          href={project.repo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-gold-500/60 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-gold-400/60 dark:hover:text-gold-300"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          {getRepoLinkLabel(project.repo_url)}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
