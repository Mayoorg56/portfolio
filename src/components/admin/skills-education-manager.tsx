'use client';

import { useState, type FormEvent } from 'react';
import { GraduationCap, Plus, Trash2, Wrench } from 'lucide-react';
import type { EducationItem, SkillItem } from '@/types/portfolio';

interface SkillsEducationManagerProps {
  skills: SkillItem[];
  education: EducationItem[];
  onSkillsChange: (next: SkillItem[]) => void;
  onEducationChange: (next: EducationItem[]) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const CATEGORIES: Array<SkillItem['category']> = [
  'Programming',
  'Web Development',
  'Electronics',
  'Productivity',
  'AI & Creative',
  'Soft Skills',
  'Other',
];

export function SkillsEducationManager({
  skills,
  education,
  onSkillsChange,
  onEducationChange,
  onNotify,
}: SkillsEducationManagerProps) {
  const [skillName, setSkillName] = useState('');
  const [skillCategory, setSkillCategory] =
    useState<SkillItem['category']>('Programming');
  const [skillLevel, setSkillLevel] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);

  const [eduDegree, setEduDegree] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduLocation, setEduLocation] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');
  const [eduStatus, setEduStatus] = useState('');
  const [eduDescription, setEduDescription] = useState('');
  const [addingEdu, setAddingEdu] = useState(false);

  const handleAddSkill = async (e: FormEvent) => {
    e.preventDefault();
    setAddingSkill(true);
    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: skillName,
          category: skillCategory,
          level: skillLevel,
          sort_order: skills.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not add skill.');
      onSkillsChange([...skills, data.skill as SkillItem]);
      setSkillName('');
      setSkillLevel('');
      onNotify('Skill added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed.', 'error');
    } finally {
      setAddingSkill(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/skills/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onSkillsChange(skills.filter((s) => s.id !== id));
      onNotify('Skill removed.');
    } catch {
      onNotify('Could not delete skill.', 'error');
    }
  };

  const handleAddEdu = async (e: FormEvent) => {
    e.preventDefault();
    setAddingEdu(true);
    try {
      const res = await fetch('/api/admin/education', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          degree: eduDegree,
          field_of_study: eduField,
          institution: eduInstitution,
          location: eduLocation,
          period: eduPeriod,
          grade_or_status: eduStatus,
          description: eduDescription,
          sort_order: education.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Could not add education.');
      onEducationChange([...education, data.education as EducationItem]);
      setEduDegree('');
      setEduField('');
      setEduInstitution('');
      setEduLocation('');
      setEduPeriod('');
      setEduStatus('');
      setEduDescription('');
      onNotify('Education entry added.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed.', 'error');
    } finally {
      setAddingEdu(false);
    }
  };

  const handleDeleteEdu = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/education/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed.');
      onEducationChange(education.filter((item) => item.id !== id));
      onNotify('Education entry deleted.');
    } catch {
      onNotify('Could not delete education entry.', 'error');
    }
  };

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div>
          <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            <Wrench className="h-5 w-5 text-gold-600 dark:text-gold-400" />
            Skills Manager
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Add or remove programming languages, web technologies, AI tools, and soft
            skills.
          </p>
        </div>

        <form
          onSubmit={handleAddSkill}
          className="glass-panel grid gap-3 rounded-xl p-4 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="Skill (e.g. TypeScript)"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
          <select
            value={skillCategory}
            onChange={(e) => setSkillCategory(e.target.value as SkillItem['category'])}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value)}
            placeholder="Note (e.g. Core Language)"
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={addingSkill}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
          >
            <Plus className="h-4 w-4" />
            Add Skill
          </button>
        </form>

        <div className="flex flex-wrap gap-2.5">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="glass-panel inline-flex items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm"
            >
              <div>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {skill.name}
                </span>
                <span className="ml-2 text-[11px] font-medium text-gold-700 dark:text-gold-400">
                  {skill.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteSkill(skill.id)}
                aria-label={`Delete ${skill.name}`}
                className="text-zinc-400 hover:text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <div>
          <h2 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            <GraduationCap className="h-5 w-5 text-gold-600 dark:text-gold-400" />
            Education Manager
          </h2>
        </div>

        <form onSubmit={handleAddEdu} className="glass-panel space-y-3 rounded-xl p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={eduDegree}
              onChange={(e) => setEduDegree(e.target.value)}
              placeholder="Degree / Qualification *"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <input
              type="text"
              value={eduField}
              onChange={(e) => setEduField(e.target.value)}
              placeholder="Field of Study"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <input
              type="text"
              required
              value={eduInstitution}
              onChange={(e) => setEduInstitution(e.target.value)}
              placeholder="Institution *"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={eduPeriod}
              onChange={(e) => setEduPeriod(e.target.value)}
              placeholder="Period (e.g. 2025 – 2029) *"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <input
              type="text"
              value={eduLocation}
              onChange={(e) => setEduLocation(e.target.value)}
              placeholder="Location"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <input
              type="text"
              value={eduStatus}
              onChange={(e) => setEduStatus(e.target.value)}
              placeholder="Status / Grade"
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={eduDescription}
              onChange={(e) => setEduDescription(e.target.value)}
              placeholder="Description..."
              className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus:border-gold-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
            />
            <button
              type="submit"
              disabled={addingEdu}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-gold-400 dark:text-zinc-950 dark:hover:bg-gold-300"
            >
              <Plus className="h-4 w-4" />
              Add Education
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="glass-panel flex items-start justify-between gap-4 rounded-xl p-4"
            >
              <div>
                <p className="text-xs font-semibold text-gold-700 dark:text-gold-400">
                  {edu.period}
                </p>
                <p className="font-bold text-zinc-950 dark:text-zinc-50">
                  {edu.degree}
                  {edu.field_of_study ? ` — ${edu.field_of_study}` : ''}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  {edu.institution} {edu.location ? `· ${edu.location}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteEdu(edu.id)}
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
