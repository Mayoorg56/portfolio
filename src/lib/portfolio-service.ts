import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
  getFallbackPortfolioData,
} from './default-data';
import { hasSupabaseEnv } from './supabase/config';
import { createSupabasePublicClient } from './supabase/server';
import type {
  AchievementItem,
  CertificateItem,
  EducationItem,
  PortfolioData,
  ProfileData,
  ProjectItem,
  SkillItem,
  SocialLinkItem,
} from '@/types/portfolio';

export async function getPortfolioData(): Promise<PortfolioData> {
  const configured = hasSupabaseEnv();
  if (!configured) {
    return getFallbackPortfolioData(false);
  }

  try {
    const supabase = createSupabasePublicClient();

    const [
      profileRes,
      educationRes,
      skillsRes,
      projectsRes,
      certificatesRes,
      achievementsRes,
      socialRes,
    ] = await Promise.all([
      supabase.from('portfolio_profile').select('*').eq('id', 'main').maybeSingle(),
      supabase.from('education').select('*').order('sort_order', { ascending: true }),
      supabase.from('skills').select('*').order('sort_order', { ascending: true }),
      supabase
        .from('projects')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase.from('achievements').select('*').order('sort_order', { ascending: true }),
      supabase.from('social_links').select('*').order('sort_order', { ascending: true }),
    ]);

    // If core schema hasn't been executed yet, return graceful fallback
    if (profileRes.error && certificatesRes.error) {
      return getFallbackPortfolioData(true);
    }

    const profile: ProfileData = profileRes.data
      ? {
          ...DEFAULT_PROFILE,
          ...profileRes.data,
          languages: Array.isArray(profileRes.data.languages)
            ? profileRes.data.languages
            : DEFAULT_PROFILE.languages,
          interests: Array.isArray(profileRes.data.interests)
            ? profileRes.data.interests
            : DEFAULT_PROFILE.interests,
        }
      : DEFAULT_PROFILE;

    const education: EducationItem[] = educationRes.error
      ? DEFAULT_EDUCATION
      : (educationRes.data ?? []);

    const skills: SkillItem[] = skillsRes.error ? DEFAULT_SKILLS : (skillsRes.data ?? []);

    const projects: ProjectItem[] = projectsRes.error
      ? DEFAULT_PROJECTS
      : (projectsRes.data ?? []);

    const certificates: CertificateItem[] = certificatesRes.error
      ? DEFAULT_CERTIFICATES
      : (certificatesRes.data ?? []);

    const achievements: AchievementItem[] = achievementsRes.error
      ? DEFAULT_ACHIEVEMENTS
      : (achievementsRes.data ?? []);

    const socialLinks: SocialLinkItem[] = socialRes.error
      ? DEFAULT_SOCIAL_LINKS
      : (socialRes.data ?? []);

    return {
      profile,
      education,
      skills,
      projects,
      certificates,
      achievements,
      socialLinks,
      dataSource: 'supabase',
      supabaseConfigured: true,
    };
  } catch {
    return getFallbackPortfolioData(configured);
  }
}
