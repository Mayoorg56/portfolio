-- ==============================================================================
-- Mayoor C N Personal Portfolio - Initial Resume-Accurate Seed Data
-- Run AFTER schema.sql in Supabase SQL Editor (or run `npm run setup:supabase`)
-- ==============================================================================

-- 1. Profile
insert into public.portfolio_profile (
  id,
  full_name,
  headline,
  tagline,
  about_summary,
  career_objective,
  location,
  email,
  phone,
  show_phone_publicly,
  availability_badge,
  profile_image_url,
  languages,
  interests
)
values (
  'main',
  'Mayoor C N',
  'Electronics & Communication Engineering Student · Web Developer · AI Tools Enthusiast',
  'Engineering student building modern web experiences, exploring AI tools, and blending technical execution with business thinking.',
  'Electronics and Communication Engineering (B.Tech) student at St Aloysius School of Engineering, Mangaluru, India (2025–2029). Possess foundational knowledge of electronics, communication systems, and programming, with strong teamwork, communication, and problem-solving skills. Dedicated to continuous learning and professional development.',
  'To build a successful career in the field of Electronics and Communication Engineering by applying technical knowledge, developing practical skills, and contributing to innovative projects. Seeking opportunities to gain industry experience, enhance professional capabilities, and grow as a skilled engineering professional.',
  'Mangaluru, Karnataka 575 003, India',
  'mayoorcn.07@gmail.com',
  '+91 84310 92564',
  false,
  'B.Tech ECE (2025–2029) · Open to Collaborations',
  '/images/profile-mayoor.jpg',
  array['English', 'Kannada', 'Hindi', 'Beginner Japanese'],
  array['Music', 'Flutist', 'Photography', 'Volleyball', 'Badminton']
)
on conflict (id) do nothing;

-- 2. Education (idempotent check using count)
do $$
begin
  if not exists (select 1 from public.education) then
    insert into public.education (degree, field_of_study, institution, location, period, description, grade_or_status, sort_order)
    values
      (
        'Bachelor of Technology (B.Tech)',
        'Electronics and Communication Engineering',
        'St Aloysius School of Engineering',
        'Mangaluru, India',
        '2025 – 2029',
        'Pursuing undergraduate engineering studies while building web projects, participating in technical clubs such as The IoT Club of Innovation, and exploring AI tools and software development.',
        'Currently Pursuing',
        1
      ),
      (
        'Senior Secondary School (PU)',
        'Pre-University Education',
        'St. Ann''s PU College',
        'Mangaluru, India',
        '2023 – 2025',
        'Completed pre-university education, strengthening analytical problem-solving foundations prior to engineering.',
        'Completed',
        2
      ),
      (
        'Higher Secondary School',
        'Secondary Education',
        'Vivekananda English Medium School',
        'Sullia, India',
        'March / April 2023',
        'Completed secondary schooling with strong communication and foundational academic skills.',
        'Completed',
        3
      );
  end if;
end $$;

-- 3. Skills
do $$
begin
  if not exists (select 1 from public.skills) then
    insert into public.skills (name, category, level, sort_order)
    values
      ('Python', 'Programming', 'Core Language', 1),
      ('C', 'Programming', 'Core Language', 2),
      ('Java', 'Programming', 'Core Language', 3),
      ('HTML', 'Web Development', 'Frontend Markup', 4),
      ('CSS', 'Web Development', 'Styling & Layout', 5),
      ('MS Excel', 'Productivity', 'Spreadsheets & Data', 6),
      ('MS Word', 'Productivity', 'Documentation', 7),
      ('AI Tools', 'AI & Creative', 'Workflow Automation', 8),
      ('Video Editing', 'AI & Creative', 'Media Production', 9),
      ('Problem-Solving', 'Soft Skills', 'Core Strength', 10),
      ('Teamwork', 'Soft Skills', 'Core Strength', 11),
      ('Communication', 'Soft Skills', 'Core Strength', 12),
      ('Learning New Technologies', 'Soft Skills', 'Core Strength', 13),
      ('Business Fundamentals', 'Other', 'Domain Interest', 14),
      ('KiCad', 'Electronics', 'Board Designing', 15);
  end if;
end $$;

-- 4. Projects
do $$
begin
  if not exists (select 1 from public.projects) then
    insert into public.projects (title, subtitle, description, technologies, repo_url, featured, sort_order)
    values
      (
        'Tanpura Drone Oscillator Module',
        'Analog Signal Processing & PCB Design',
        'Collaborated with a team to design and develop an analog low-pass filter for Tanpura drone signal processing. Implemented a two-tone oscillator, summing mixer, and tone control circuit using LM741 op-amps to reduce unwanted harmonics and improve audio quality. Used KiCad, ngspice, and Python for circuit design, simulation, and signal analysis.',
        array['KiCad', 'ngspice', 'Python', 'LM741 Op-Amps', 'Analog Circuit Design'],
        'https://github.com/Mayoorg56',
        true,
        1
      ),
      (
        'College Hall Booking Website (BookSpace)',
        'Campus Seminar & Facility Reservation Platform',
        'Developed a web application designed to streamline booking college seminar halls and campus facilities, helping simplify scheduling and availability visibility.',
        array['HTML', 'CSS', 'Web Design'],
        null,
        true,
        2
      ),
      (
        'Fire Safety & Security Website',
        'Business Web Presence & Service Showcase',
        'Designed a professional website for a fire safety and security business, focused on clear service communication, trustworthy branding, and accessible client navigation.',
        array['HTML', 'CSS', 'UI Design'],
        null,
        true,
        3
      ),
      (
        'Personal Portfolio Website',
        'Developer & Student Brand Showcase',
        'Created a personal portfolio website to showcase academic credentials, programming skills, projects, certifications, and extracurricular achievements in a modern responsive format.',
        array['Next.js', 'React', 'Tailwind CSS', 'Supabase'],
        'https://github.com/Mayoorg56',
        true,
        4
      );
  end if;
end $$;

-- 5. Certificates
do $$
begin
  if not exists (select 1 from public.certificates) then
    insert into public.certificates (title, issuing_organization, completion_date, description, verification_url, image_url, pdf_url, featured, sort_order)
    values
      (
        'Cyber Job Simulation',
        'Deloitte (via Forage)',
        'June 30, 2026',
        'Completed practical cybersecurity tasks during June 2026. Enrolment Verification Code: WfRa9rsAH8BGRAB3R | User Verification Code: 6a42a83e39b118f72fe024e4.',
        null,
        '/certificates/deloitte-cyber-job-simulation.png',
        null,
        true,
        1
      ),
      (
        'Build Your Own Chatbot (CB0101EN)',
        'IBM · Cognitive Class',
        'January 6, 2026',
        'Successfully completed and received a passing grade in Build Your Own Chatbot (CB0101EN, provided by IBM Developer Skills Network on cognitiveclass.ai).',
        'https://courses.cognitiveclass.ai/certificates/a79bf4ed1862481d865a048a9eac6a8d',
        '/certificates/ibm-build-your-own-chatbot.jpg',
        null,
        true,
        2
      ),
      (
        'Introduction to Generative AI Studio',
        'Google Cloud · Simplilearn SkillUP',
        'January 8, 2026',
        'Completed the Google Cloud course "Introduction to Generative AI Studio" on Simplilearn SkillUP. Certificate code: 9693459.',
        null,
        '/certificates/google-cloud-generative-ai-studio.jpg',
        null,
        true,
        3
      ),
      (
        'Future Sprint 2026 – 8-Hour Open Theme Hackathon',
        'St Aloysius (Deemed to be University), Mangaluru',
        'March 26, 2026',
        'Certificate of Participation for Future Sprint 2026, organized by the School of Engineering and the School of Information Science and Technology, demonstrating teamwork and problem-solving skills.',
        null,
        null,
        '/certificates/future-sprint-2026-hackathon.pdf',
        true,
        4
      ),
      (
        'SCOPE 2026 – IoT Based Intelligent Misting System for Orchid Farm',
        'St Aloysius (Deemed to be University), Mangaluru',
        'September 2, 2026',
        'Certificate of Presentation for presenting the paper "IoT Based intelligent misting system for orchid farm" at the 1st St Aloysius Conference on Perspectives in Engineering (SCOPE 2026), organized by the School of Engineering.',
        null,
        '/certificates/st-aloysius-scope-2026-iot-misting-paper.jpg',
        null,
        true,
        5
      ),
      (
        'Generative - AI for All',
        'Infosys | Springboard',
        'July 21, 2026',
        'Course Completion Certificate awarded by Infosys Limited via Infosys Springboard for completing Generative - AI for All.',
        'https://verify.onwingspan.com',
        '/certificates/infosys-generative-ai-for-all.jpg',
        null,
        true,
        6
      ),
      (
        'Artificial Intelligence for All',
        'Infosys | Springboard',
        'July 21, 2026',
        'Course Completion Certificate awarded by Infosys Limited via Infosys Springboard for completing Artificial Intelligence for All.',
        'https://verify.onwingspan.com',
        '/certificates/infosys-artificial-intelligence-for-all.jpg',
        null,
        true,
        7
      ),
      (
        'Email Writing Skills',
        'Infosys | Springboard',
        'July 21, 2026',
        'Course Completion Certificate awarded by Infosys Limited via Infosys Springboard for completing Email Writing Skills.',
        'https://verify.onwingspan.com',
        '/certificates/infosys-email-writing-skills.jpg',
        null,
        true,
        8
      ),
      (
        'Data Science for Beginners',
        'Board Infinity',
        'March 21, 2026',
        'Certificate of Completion issued by Board Infinity for completing the course in Data Science for Beginners. Certificate No.: CERT-20260321-7835264.',
        null,
        '/certificates/board-infinity-data-science-for-beginners.png',
        null,
        true,
        9
      ),
      (
        'II Prize – International Robotics Workshop ("From Hardware to Intelligent Systems")',
        'St Aloysius (Deemed to be University), Mangaluru',
        'October 7, 2026',
        'Certificate of Achievement for securing II Prize in the One-Day International Robotics Workshop "From Hardware to Intelligent Systems", organized by the School of Engineering (with Dr Tad Gonsalves, Sophia University, Tokyo).',
        null,
        '/certificates/robotics-workshop-hardware-to-intelligent-systems-ii-prize.jpg',
        null,
        true,
        10
      ),
      (
        'International Robotics Workshop ("From Hardware to Intelligent Systems") – Participation',
        'St Aloysius (Deemed to be University), Mangaluru',
        'October 5, 2026',
        'Certificate of Participation for completing the One-Day International Robotics Workshop "From Hardware to Intelligent Systems", organized by the School of Engineering, Department of ECE.',
        null,
        '/certificates/robotics-workshop-hardware-to-intelligent-systems-participation.jpg',
        null,
        true,
        11
      );
  end if;
end $$;

-- 6. Achievements & Extra-Curricular Activities
do $$
begin
  if not exists (select 1 from public.achievements) then
    insert into public.achievements (title, organization, date_label, category, description, sort_order)
    values
      (
        'Member – The IoT Club of Innovation',
        'St Aloysius School of Engineering',
        '2026 – Present',
        'Club & Technical Activity',
        'Active member contributing to collaborative Internet of Things (IoT) exploration, innovation initiatives, and peer learning in electronics and software.',
        1
      ),
      (
        'II Prize – International Robotics Workshop ("From Hardware to Intelligent Systems")',
        'St Aloysius (Deemed to be University), Mangaluru',
        'October 7, 2026',
        'Award & Technical Recognition',
        'Secured II Prize in the One-Day International Robotics Workshop "From Hardware to Intelligent Systems", organized by the School of Engineering.',
        2
      ),
      (
        'Future Sprint 2026 – 8-Hour Open Theme Hackathon',
        'St Aloysius (Deemed to be University), Mangaluru',
        'March 26, 2026',
        'Competition & Certification',
        'Participated in Future Sprint 2026 organized by the School of Engineering and School of Information Science and Technology, demonstrating teamwork and innovative problem-solving.',
        3
      );
  end if;
end $$;

-- 7. Social Links
do $$
begin
  if not exists (select 1 from public.social_links) then
    insert into public.social_links (platform, label, url, icon_name, sort_order)
    values
      ('LinkedIn', 'linkedin.com/in/mayoor-c-n-40a1173a5', 'https://www.linkedin.com/in/mayoor-c-n-40a1173a5/', 'linkedin', 1),
      ('GitHub', 'github.com/Mayoorg56', 'https://github.com/Mayoorg56', 'github', 2),
      ('Email', 'mayoorcn.07@gmail.com', 'mailto:mayoorcn.07@gmail.com', 'mail', 3);
  end if;
end $$;
