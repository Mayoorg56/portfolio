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

export const DEFAULT_PROFILE: ProfileData = {
  id: 'main',
  full_name: 'Mayoor C N',
  headline:
    'Electronics & Communication Engineering Student · Web Developer · AI Tools Enthusiast',
  tagline:
    'Engineering student building modern web experiences, exploring AI tools, and blending technical execution with business thinking.',
  about_summary:
    'Electronics and Communication Engineering (B.Tech) student at St Aloysius School of Engineering, Mangaluru, India (2025–2029). Possess foundational knowledge of electronics, communication systems, and programming, with strong teamwork, communication, and problem-solving skills. Dedicated to continuous learning and professional development.',
  career_objective:
    'To build a successful career in the field of Electronics and Communication Engineering by applying technical knowledge, developing practical skills, and contributing to innovative projects. Seeking opportunities to gain industry experience, enhance professional capabilities, and grow as a skilled engineering professional.',
  location: 'Mangaluru, Karnataka 575 003, India',
  email: 'mayoorcn.07@gmail.com',
  phone: '+91 84310 92564',
  show_phone_publicly: false,
  availability_badge: 'B.Tech ECE (2025–2029) · Open to Collaborations',
  profile_image_url: '/images/profile-mayoor.jpg',
  profile_image_path: null,
  resume_pdf_url: null,
  resume_pdf_path: null,
  resume_updated_at: null,
  languages: ['English', 'Kannada', 'Hindi', 'Beginner Japanese'],
  interests: ['Music', 'Flutist', 'Photography', 'Volleyball', 'Badminton'],
};

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: 'edu-1',
    degree: 'Bachelor of Technology (B.Tech)',
    field_of_study: 'Electronics and Communication Engineering',
    institution: 'St Aloysius School of Engineering',
    location: 'Mangaluru, India',
    period: '2025 – 2029',
    description:
      'Pursuing undergraduate engineering studies while building web projects, participating in technical clubs such as The IoT Club of Innovation, and exploring AI tools and software development.',
    grade_or_status: 'Currently Pursuing',
    sort_order: 1,
  },
  {
    id: 'edu-2',
    degree: 'Senior Secondary School (PU)',
    field_of_study: 'Pre-University Education',
    institution: "St. Ann's PU College",
    location: 'Mangaluru, India',
    period: '2023 – 2025',
    description:
      'Completed pre-university education, strengthening analytical and problem-solving foundations prior to engineering.',
    grade_or_status: 'Completed',
    sort_order: 2,
  },
  {
    id: 'edu-3',
    degree: 'Higher Secondary School',
    field_of_study: 'Secondary Education',
    institution: 'Vivekananda English Medium School',
    location: 'Sullia, India',
    period: 'March / April 2023',
    description:
      'Completed secondary schooling with strong communication and foundational academic skills.',
    grade_or_status: 'Completed',
    sort_order: 3,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  { id: 'skill-1', name: 'Python', category: 'Programming', level: 'Core Language', sort_order: 1 },
  { id: 'skill-2', name: 'C', category: 'Programming', level: 'Core Language', sort_order: 2 },
  { id: 'skill-3', name: 'Java', category: 'Programming', level: 'Core Language', sort_order: 3 },
  { id: 'skill-4', name: 'HTML', category: 'Web Development', level: 'Frontend Markup', sort_order: 4 },
  { id: 'skill-5', name: 'CSS', category: 'Web Development', level: 'Styling & Layout', sort_order: 5 },
  { id: 'skill-6', name: 'MS Excel', category: 'Productivity', level: 'Spreadsheets & Data', sort_order: 6 },
  { id: 'skill-7', name: 'MS Word', category: 'Productivity', level: 'Documentation', sort_order: 7 },
  { id: 'skill-8', name: 'AI Tools', category: 'AI & Creative', level: 'Workflow Automation', sort_order: 8 },
  { id: 'skill-9', name: 'Video Editing', category: 'AI & Creative', level: 'Media Production', sort_order: 9 },
  { id: 'skill-10', name: 'Problem-Solving', category: 'Soft Skills', level: 'Core Strength', sort_order: 10 },
  { id: 'skill-11', name: 'Teamwork', category: 'Soft Skills', level: 'Core Strength', sort_order: 11 },
  { id: 'skill-12', name: 'Communication', category: 'Soft Skills', level: 'Core Strength', sort_order: 12 },
  {
    id: 'skill-13',
    name: 'Learning New Technologies',
    category: 'Soft Skills',
    level: 'Core Strength',
    sort_order: 13,
  },
  { id: 'skill-14', name: 'Business Fundamentals', category: 'Other', level: 'Domain Interest', sort_order: 14 },
  { id: 'skill-15', name: 'KiCad', category: 'Electronics', level: 'Board Designing', sort_order: 15 },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-1',
    title: 'Tanpura Drone Oscillator Module',
    subtitle: 'Analog Signal Processing & PCB Design',
    description:
      'Collaborated with a team to design and develop an analog low-pass filter for Tanpura drone signal processing. Implemented a two-tone oscillator, summing mixer, and tone control circuit using LM741 op-amps to reduce unwanted harmonics and improve audio quality. Used KiCad, ngspice, and Python for circuit design, simulation, and signal analysis.',
    technologies: ['KiCad', 'ngspice', 'Python', 'LM741 Op-Amps', 'Analog Circuit Design'],
    image_url: null,
    image_path: null,
    live_url: null,
    repo_url: 'https://github.com/Mayoorg56',
    featured: true,
    sort_order: 1,
  },
  {
    id: 'proj-2',
    title: 'College Hall Booking Website (BookSpace)',
    subtitle: 'Campus Seminar & Facility Reservation Platform',
    description:
      'Developed a web application designed to streamline booking college seminar halls and campus facilities, helping simplify scheduling and availability visibility.',
    technologies: ['HTML', 'CSS', 'Web Design'],
    image_url: null,
    image_path: null,
    live_url: null,
    repo_url: null,
    featured: true,
    sort_order: 2,
  },
  {
    id: 'proj-3',
    title: 'Fire Safety & Security Website',
    subtitle: 'Business Web Presence & Service Showcase',
    description:
      'Designed a professional website for a fire safety and security business, focused on clear service communication, trustworthy branding, and accessible client navigation.',
    technologies: ['HTML', 'CSS', 'UI Design'],
    image_url: null,
    image_path: null,
    live_url: null,
    repo_url: null,
    featured: true,
    sort_order: 3,
  },
  {
    id: 'proj-4',
    title: 'Personal Portfolio Website',
    subtitle: 'Developer & Student Brand Showcase',
    description:
      'Created a personal portfolio website to showcase academic credentials, programming skills, projects, certifications, and extracurricular achievements in a modern responsive format.',
    technologies: ['Next.js', 'React', 'Tailwind CSS', 'Supabase'],
    image_url: null,
    image_path: null,
    live_url: null,
    repo_url: 'https://github.com/Mayoorg56',
    featured: true,
    sort_order: 4,
  },
];

export const DEFAULT_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-1',
    title: 'Cyber Job Simulation',
    issuing_organization: 'Deloitte (via Forage)',
    completion_date: 'June 30, 2026',
    description:
      'Completed practical cybersecurity tasks during June 2026. Enrolment Verification Code: WfRa9rsAH8BGRAB3R | User Verification Code: 6a42a83e39b118f72fe024e4.',
    verification_url: null,
    image_url: '/certificates/deloitte-cyber-job-simulation.png',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 1,
  },
  {
    id: 'cert-2',
    title: 'Build Your Own Chatbot (CB0101EN)',
    issuing_organization: 'IBM · Cognitive Class',
    completion_date: 'January 6, 2026',
    description:
      'Successfully completed and received a passing grade in Build Your Own Chatbot (CB0101EN, provided by IBM Developer Skills Network on cognitiveclass.ai).',
    verification_url:
      'https://courses.cognitiveclass.ai/certificates/a79bf4ed1862481d865a048a9eac6a8d',
    image_url: '/certificates/ibm-build-your-own-chatbot.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 2,
  },
  {
    id: 'cert-3',
    title: 'Introduction to Generative AI Studio',
    issuing_organization: 'Google Cloud · Simplilearn SkillUP',
    completion_date: 'January 8, 2026',
    description:
      'Completed the Google Cloud course "Introduction to Generative AI Studio" on Simplilearn SkillUP. Certificate code: 9693459.',
    verification_url: null,
    image_url: '/certificates/google-cloud-generative-ai-studio.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 3,
  },
  {
    id: 'cert-4',
    title: 'Future Sprint 2026 – 8-Hour Open Theme Hackathon',
    issuing_organization: 'St Aloysius (Deemed to be University), Mangaluru',
    completion_date: 'March 26, 2026',
    description:
      'Certificate of Participation for Future Sprint 2026, organized by the School of Engineering and the School of Information Science and Technology, demonstrating teamwork and problem-solving skills.',
    verification_url: null,
    image_url: null,
    image_path: null,
    pdf_url: '/certificates/future-sprint-2026-hackathon.pdf',
    pdf_path: null,
    featured: true,
    sort_order: 4,
  },
  {
    id: 'cert-5',
    title: 'SCOPE 2026 – IoT Based Intelligent Misting System for Orchid Farm',
    issuing_organization: 'St Aloysius (Deemed to be University), Mangaluru',
    completion_date: 'September 2, 2026',
    description:
      'Certificate of Presentation for presenting the paper "IoT Based intelligent misting system for orchid farm" at the 1st St Aloysius Conference on Perspectives in Engineering (SCOPE 2026), organized by the School of Engineering.',
    verification_url: null,
    image_url: '/certificates/st-aloysius-scope-2026-iot-misting-paper.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 5,
  },
  {
    id: 'cert-6',
    title: 'Generative - AI for All',
    issuing_organization: 'Infosys | Springboard',
    completion_date: 'July 21, 2026',
    description:
      'Course Completion Certificate awarded by Infosys Limited via Infosys Springboard for completing Generative - AI for All.',
    verification_url: 'https://verify.onwingspan.com',
    image_url: '/certificates/infosys-generative-ai-for-all.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 6,
  },
  {
    id: 'cert-7',
    title: 'Artificial Intelligence for All',
    issuing_organization: 'Infosys | Springboard',
    completion_date: 'July 21, 2026',
    description:
      'Course Completion Certificate awarded by Infosys Limited via Infosys Springboard for completing Artificial Intelligence for All.',
    verification_url: 'https://verify.onwingspan.com',
    image_url: '/certificates/infosys-artificial-intelligence-for-all.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 7,
  },
  {
    id: 'cert-8',
    title: 'Email Writing Skills',
    issuing_organization: 'Infosys | Springboard',
    completion_date: 'July 21, 2026',
    description:
      'Course Completion Certificate awarded by Infosys Limited via Infosys Springboard for completing Email Writing Skills.',
    verification_url: 'https://verify.onwingspan.com',
    image_url: '/certificates/infosys-email-writing-skills.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 8,
  },
  {
    id: 'cert-9',
    title: 'Data Science for Beginners',
    issuing_organization: 'Board Infinity',
    completion_date: 'March 21, 2026',
    description:
      'Certificate of Completion issued by Board Infinity for completing the course in Data Science for Beginners. Certificate No.: CERT-20260321-7835264.',
    verification_url: null,
    image_url: '/certificates/board-infinity-data-science-for-beginners.png',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 9,
  },
  {
    id: 'cert-10',
    title: 'II Prize – International Robotics Workshop ("From Hardware to Intelligent Systems")',
    issuing_organization: 'St Aloysius (Deemed to be University), Mangaluru',
    completion_date: 'October 7, 2026',
    description:
      'Certificate of Achievement for securing II Prize in the One-Day International Robotics Workshop "From Hardware to Intelligent Systems", organized by the School of Engineering (with Dr Tad Gonsalves, Sophia University, Tokyo).',
    verification_url: null,
    image_url: '/certificates/robotics-workshop-hardware-to-intelligent-systems-ii-prize.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 10,
  },
  {
    id: 'cert-11',
    title: 'International Robotics Workshop ("From Hardware to Intelligent Systems") – Participation',
    issuing_organization: 'St Aloysius (Deemed to be University), Mangaluru',
    completion_date: 'October 5, 2026',
    description:
      'Certificate of Participation for completing the One-Day International Robotics Workshop "From Hardware to Intelligent Systems", organized by the School of Engineering, Department of ECE.',
    verification_url: null,
    image_url:
      '/certificates/robotics-workshop-hardware-to-intelligent-systems-participation.jpg',
    image_path: null,
    pdf_url: null,
    pdf_path: null,
    featured: true,
    sort_order: 11,
  },
];

export const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-1',
    title: 'Member – The IoT Club of Innovation',
    organization: 'St Aloysius School of Engineering',
    date_label: '2026 – Present',
    category: 'Club & Technical Activity',
    description:
      'Active member contributing to collaborative Internet of Things (IoT) exploration, innovation initiatives, and peer learning in electronics and software.',
    sort_order: 1,
  },
  {
    id: 'ach-2',
    title: 'II Prize – International Robotics Workshop ("From Hardware to Intelligent Systems")',
    organization: 'St Aloysius (Deemed to be University), Mangaluru',
    date_label: 'October 7, 2026',
    category: 'Award & Technical Recognition',
    description:
      'Secured II Prize in the One-Day International Robotics Workshop "From Hardware to Intelligent Systems", organized by the School of Engineering.',
    sort_order: 2,
  },
  {
    id: 'ach-3',
    title: 'Future Sprint 2026 – 8-Hour Open Theme Hackathon',
    organization: 'St Aloysius (Deemed to be University), Mangaluru',
    date_label: 'March 26, 2026',
    category: 'Competition & Certification',
    description:
      'Participated in Future Sprint 2026 organized by the School of Engineering and School of Information Science and Technology, demonstrating teamwork and innovative problem-solving.',
    sort_order: 3,
  },
];

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'social-1',
    platform: 'LinkedIn',
    label: 'linkedin.com/in/mayoor-c-n-40a1173a5',
    url: 'https://www.linkedin.com/in/mayoor-c-n-40a1173a5/',
    icon_name: 'linkedin',
    sort_order: 1,
  },
  {
    id: 'social-2',
    platform: 'GitHub',
    label: 'github.com/Mayoorg56',
    url: 'https://github.com/Mayoorg56',
    icon_name: 'github',
    sort_order: 2,
  },
  {
    id: 'social-3',
    platform: 'Email',
    label: 'mayoorcn.07@gmail.com',
    url: 'mailto:mayoorcn.07@gmail.com',
    icon_name: 'mail',
    sort_order: 3,
  },
];

export function getFallbackPortfolioData(supabaseConfigured: boolean): PortfolioData {
  return {
    profile: DEFAULT_PROFILE,
    education: DEFAULT_EDUCATION,
    skills: DEFAULT_SKILLS,
    projects: DEFAULT_PROJECTS,
    certificates: DEFAULT_CERTIFICATES,
    achievements: DEFAULT_ACHIEVEMENTS,
    socialLinks: DEFAULT_SOCIAL_LINKS,
    dataSource: 'fallback',
    supabaseConfigured,
  };
}
