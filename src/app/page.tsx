import { AboutAndEducationSection } from '@/components/about-section';
import { AchievementsAndResumeSection } from '@/components/achievements-section';
import { CertificatesSection } from '@/components/certificates-section';
import { ContactSection } from '@/components/contact-section';
import { Footer } from '@/components/footer';
import { HeroSection } from '@/components/hero-section';
import { Navbar } from '@/components/navbar';
import { ProjectsSection } from '@/components/projects-section';
import { SkillsSection } from '@/components/skills-section';
import { getPortfolioData } from '@/lib/portfolio-service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getPortfolioData();

  return (
    <div className="min-h-screen">
      <Navbar name={data.profile.full_name} />

      <main id="main-content">
        <HeroSection
          profile={data.profile}
          socialLinks={data.socialLinks}
          stats={{
            projects: data.projects.length,
            certificates: data.certificates.length,
            skills: data.skills.length,
          }}
        />

        <AboutAndEducationSection
          profile={data.profile}
          education={data.education}
        />

        <SkillsSection skills={data.skills} />

        <ProjectsSection projects={data.projects} />

        <CertificatesSection certificates={data.certificates} />

        <AchievementsAndResumeSection
          achievements={data.achievements}
          profile={data.profile}
        />

        <ContactSection
          profile={data.profile}
          socialLinks={data.socialLinks}
        />
      </main>

      <Footer name={data.profile.full_name} />
    </div>
  );
}
