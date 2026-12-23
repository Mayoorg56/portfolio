'use client';

import { useMemo, useState } from 'react';
import {
  Briefcase,
  Code2,
  Cpu,
  FileSpreadsheet,
  Globe,
  Users,
  Zap,
} from 'lucide-react';
import type { SkillItem } from '@/types/portfolio';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';

const CATEGORY_ORDER: Array<SkillItem['category']> = [
  'Programming',
  'Web Development',
  'Electronics',
  'AI & Creative',
  'Productivity',
  'Soft Skills',
  'Other',
];

function CategoryIcon({ category }: { category: SkillItem['category'] }) {
  const cls = 'h-4 w-4 text-gold-600 dark:text-gold-400';
  switch (category) {
    case 'Programming':
      return <Code2 className={cls} />;
    case 'Web Development':
      return <Globe className={cls} />;
    case 'Electronics':
      return <Zap className={cls} />;
    case 'AI & Creative':
      return <Cpu className={cls} />;
    case 'Productivity':
      return <FileSpreadsheet className={cls} />;
    case 'Soft Skills':
      return <Users className={cls} />;
    default:
      return <Briefcase className={cls} />;
  }
}

export function SkillsSection({ skills }: { skills: SkillItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const availableCategories = useMemo(() => {
    const present = new Set(skills.map((s) => s.category));
    return CATEGORY_ORDER.filter((cat) => present.has(cat));
  }, [skills]);

  const grouped = useMemo(() => {
    const targetCats =
      selectedCategory === 'All'
        ? availableCategories
        : availableCategories.filter((c) => c === selectedCategory);

    return targetCats.map((category) => ({
      category,
      items: skills.filter((s) => s.category === category),
    }));
  }, [availableCategories, selectedCategory, skills]);

  return (
    <section id="skills" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="03 / Competencies"
              title="Technical Skills & Core Strengths"
              subtitle="Programming languages, web development fundamentals, AI workflow tools, and professional capabilities."
            />

            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                onClick={() => setSelectedCategory('All')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                  selectedCategory === 'All'
                    ? 'bg-zinc-950 text-white dark:bg-gold-400 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-gold-500/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                }`}
              >
                All ({skills.length})
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                    selectedCategory === cat
                      ? 'bg-zinc-950 text-white dark:bg-gold-400 dark:text-zinc-950'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:border-gold-500/50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {grouped.map((group) => (
            <Reveal key={group.category}>
              <div className="glass-panel flex h-full flex-col rounded-2xl p-6 transition-colors duration-200 hover:border-gold-500/45 dark:hover:border-gold-400/40">
                <div className="flex items-center justify-between border-b border-zinc-200/80 pb-4 dark:border-zinc-800">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gold-500/25 bg-gold-500/10">
                      <CategoryIcon category={group.category} />
                    </span>
                    <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-zinc-950 dark:text-zinc-50">
                      {group.category}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-zinc-400 tabular-nums">
                    {group.items.length}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <div
                      key={skill.id}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/70"
                    >
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {skill.name}
                      </p>
                      {skill.level && (
                        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                          {skill.level}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
