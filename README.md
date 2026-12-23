# Mayoor C N — Personal Portfolio Website

A modern, responsive personal portfolio and content management platform built for **Mayoor C N** (Electronics & Communication Engineering student at St Aloysius School of Engineering, Mangaluru) using **Next.js 16**, **React**, **Tailwind CSS**, and **Supabase** (PostgreSQL, Storage, and Authentication).

---

## Features

- **Modern Minimalist Design**: Black, white, and subtle blue accent palette with dark/light mode toggle, smooth scroll-reveal animations, and glassmorphism cards.
- **9 Complete Public Sections**:
  1. **Home (Hero)** — Introduction, availability badge, portrait, quick stats, contact CTA, and resume download button.
  2. **About Me** — Resume-grounded profile, career objective, languages (`English`, `Kannada`, `Hindi`, `Japanese`), and interests (`Music`, `Flutist`, `Photography`, `Volleyball`, `Badminton`).
  3. **Education** — Academic timeline (`B.Tech ECE` at St Aloysius School of Engineering, `St. Ann's PU College`, `Vivekananda English Medium School`).
  4. **Skills** — Interactive category filter covering Programming (`Python`, `C`, `Java`), Web Development (`HTML`, `CSS`), Productivity (`MS Excel`, `MS Word`), AI & Creative (`AI Tools`, `Video Editing`), and Soft Skills.
  5. **Projects** — Project showcase for *College Hall Booking Website (BookSpace)*, *Fire Safety & Security Website*, and *Personal Portfolio Website*.
  6. **Certifications** — Searchable certificate gallery with **Lightbox Image Preview**, **Embedded PDF Viewer**, verification links, and download buttons.
  7. **Achievements & Activities** — *The IoT Club of Innovation* membership and hackathon credentials.
  8. **Resume** — Dedicated PDF download and inline PDF preview modal.
  9. **Contact** — Copyable email, social links (`LinkedIn`, `GitHub`, `Email`), and a working contact message form saved to Supabase.
- **Authenticated Admin Dashboard (`/admin`)**:
  - Protected via **Supabase Auth** (`@supabase/ssr`), Next.js `proxy.ts` route protection, server-side `requireAdminUser()` validation, and PostgreSQL **Row Level Security (RLS)**.
  - Upload certificate **images** (`JPG`, `PNG`, `WEBP`) and **PDFs** (`PDF`) to **Supabase Storage**.
  - Edit, preview, reorder, and delete certificates (automatically removing deleted files from Supabase Storage).
  - Manage About Me, career objective, profile picture, resume PDF, projects, skills, education, achievements, social links, and contact messages.

---

## Running Locally (Beginner-Friendly Guide)

### Step 1: Install Prerequisites
Make sure **Node.js 20+** is installed on your computer:
```bash
node -v
npm -v
```

### Step 2: Install Dependencies
Inside the project folder (`d:\MY PERSONAL WEBSITE`):
```bash
npm install
```
*(On Windows PowerShell if `npm` script execution is disabled, run `npm.cmd install` or allow local scripts.)*

### Step 3: Create Your Free Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project (e.g. `mayoor-portfolio`).
2. Wait ~1–2 minutes for the database to finish provisioning.
3. Open **Project Settings → API** and note down:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **anon / public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`) — *keep this private; never commit it to GitHub!*

### Step 4: Configure `.env.local`
Copy `.env.example` to `.env.local` and fill in your Supabase keys:
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_EMAIL=mayoorcn.07@gmail.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Step 5: Set Up Database Tables & Storage Bucket
1. Open your Supabase Dashboard → **SQL Editor**.
2. Open [`supabase/schema.sql`](./supabase/schema.sql) from this repository, copy its entire contents, paste into SQL Editor, and click **Run**.
   - This creates all 8 tables (`portfolio_profile`, `education`, `skills`, `projects`, `certificates`, `achievements`, `social_links`, `contact_messages`), enables Row Level Security (RLS), and creates the `portfolio-assets` storage bucket.
3. Next, open [`supabase/seed.sql`](./supabase/seed.sql), copy its contents, paste into SQL Editor, and click **Run**.
   - This populates your portfolio with your real resume information!
4. Optionally verify your setup from terminal:
   ```bash
   npm run setup:supabase
   ```

### Step 6: Create Your Admin Login User (Important!)
1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
   - Keep **Email** enabled.
2. Go to **Authentication → Sign In / Up** (or Project Auth Settings) and **disable "Allow new users to sign up"** so strangers cannot register accounts.
3. Go to **Authentication → Users → Add user → Create new user**:
   - **Email**: `mayoorcn.07@gmail.com` (must match `ADMIN_EMAIL` in `.env.local`)
   - **Password**: choose a strong password
   - Check **Auto Confirm User** and click **Create user**.

### Step 7: Start the Development Server
```bash
npm run dev
```
- Public portfolio: [http://localhost:3000](http://localhost:3000)
- Admin login: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)
- Admin dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## Using the Certificate Upload System

1. Sign in at `/admin/login`.
2. In **Certificates Manager**, click **Upload New Certificate**.
3. Enter the certificate **Title**, **Issuing Organisation**, **Completion Date**, **Description**, and optional **Verification URL**.
4. Upload a certificate **Image** (`JPG`/`PNG`/`WEBP`) and/or **PDF** (`PDF`).
5. Inspect the **Live Card Preview** on the right, then click **Create Certificate**.
6. Refresh `/` — your new certificate appears immediately on the public portfolio. Visitors can click it to view the enlarged image, switch to the embedded PDF viewer, download the PDF, or verify the credential URL.

---

## Deploying Online (Vercel + Supabase)

1. Push this project folder to a **GitHub** repository (ensure `.env.local` is **not** committed — `.gitignore` excludes it automatically).
2. Sign in to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repository.
3. Under **Environment Variables**, add the same 5 variables from `.env.local`, updating `NEXT_PUBLIC_SITE_URL` to your live Vercel domain (e.g. `https://mayoor-portfolio.vercel.app`).
4. Click **Deploy**.
5. In **Supabase Dashboard → Authentication → URL Configuration**, set **Site URL** to your live Vercel URL so auth redirects work seamlessly.

---

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build production bundle
- `npm run start` — Serve production build
- `npm run typecheck` — Run TypeScript compiler checks
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest automated unit & API tests
- `npm run setup:supabase` — Verify Supabase bucket & schema readiness
