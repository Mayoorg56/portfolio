export interface ProfileData {
  id: string;
  full_name: string;
  headline: string;
  tagline: string;
  about_summary: string;
  career_objective: string;
  location: string;
  email: string;
  phone: string;
  show_phone_publicly: boolean;
  availability_badge: string;
  profile_image_url: string | null;
  profile_image_path: string | null;
  resume_pdf_url: string | null;
  resume_pdf_path: string | null;
  resume_updated_at: string | null;
  languages: string[];
  interests: string[];
  updated_at?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  field_of_study: string;
  institution: string;
  location: string;
  period: string;
  description: string;
  grade_or_status: string;
  sort_order: number;
  created_at?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category:
    | 'Programming'
    | 'Web Development'
    | 'Electronics'
    | 'Productivity'
    | 'AI & Creative'
    | 'Soft Skills'
    | 'Other';
  level: string;
  sort_order: number;
  created_at?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  technologies: string[];
  image_url: string | null;
  image_path: string | null;
  live_url: string | null;
  repo_url: string | null;
  featured: boolean;
  sort_order: number;
  created_at?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuing_organization: string;
  completion_date: string;
  description: string;
  verification_url: string | null;
  image_url: string | null;
  image_path: string | null;
  pdf_url: string | null;
  pdf_path: string | null;
  featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  date_label: string;
  category: string;
  description: string;
  sort_order: number;
  created_at?: string;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon_name: string;
  sort_order: number;
  created_at?: string;
}

export interface ContactMessageItem {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface PortfolioData {
  profile: ProfileData;
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  achievements: AchievementItem[];
  socialLinks: SocialLinkItem[];
  dataSource: 'supabase' | 'fallback';
  supabaseConfigured: boolean;
}
