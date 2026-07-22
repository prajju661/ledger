# 🧠 LifeLedger AI

An intelligent, AI-powered personal life management application designed to organize daily life, track items, manage routines, schedule activities, and coordinate with family members—all customized to specific user roles and backed by a unified personal assistant.

---

## 📌 Features

### Core Management
* **🔐 Secure Auth**: Built on Supabase Authentication with protected, role-based dashboards.
* **👤 Dynamic Dashboard**: Auto-organizes sections, metrics, and panels tailored to user profiles.
* **📦 WhereDidItGo**: Track locations and storage of critical objects.
* **🔄 Repeat (Routines)**: Manage recurring daily, weekly, and custom tasks.
* **📝 LifeLog**: Log completed activities with timestamps and searchable records.

### Unified AI Assistant Upgrade
* **🧠 Unified AI Assistant**: The assistant queries the user's complete context in parallel (active routines, pending tasks, goals, activity logs, elder metrics, and family connections) before replying, offering hyper-personalized, context-aware answers.
* **⚡ AI Quick Actions**: One-click custom prompts targeting specific schedule plans.
* **📅 Plan My Day**: Generates a complete daily plan detailing Morning, Afternoon, Evening, Priorities, and breaks based on real due tasks.
* **💡 AI Summary Card**: Dynamic, 2-4 sentence personalized greetings, priorities, alerts, and motivational recommendations on dashboard mount.
* **🎯 AI Goal Planner**: Translates natural goals into structured, saveable milestones and associated routines.
* **🔍 Smart Search**: Leverages Gemini to classify search queries and match them to exact Supabase records securely without hallucinating items.

### Interactive Speech & Custom UI
* **🎤 Voice Interaction**: Speech-to-text input using the browser-native Web Speech API. Supports auto-send preferences, voice state indicators, visual wave animations, and silence fallback sensors.
* **🎨 Dynamic Role Themes**: Color palettes, border styles, responsive illustration vectors, and custom layouts that synchronize automatically:
  * 👶 **Child**: Sky Blue & Yellow, bright playful rounded layout.
  * 💼 **Professional**: Indigo & Emerald, sharp focused corporate layout.
  * 🏡 **Homemaker**: Emerald & Amber, warm clean household layout.
  * 👵 **Elder**: Royal Blue & Coral, enhanced contrast borders, and global font scale adjustments for readability.

### Collaborative Sharing & Notifications
* **👪 Family Sharing**: Invite relatives by email to share care details. Incoming connections display actionable Accept/Decline responses. Toggle outgoing sharing filters (Routines, Medicines, Emergency, Goals) in real-time, allowing children or caregivers to monitor seniors safely.
* **🔔 Real Browser Notifications**: Native browser permission requests and settings toggles for routines, homework, goals, medications, meetings, shopping, meals, and emergency contact configurations. Runs on background service worker client scheduling triggers, with hot-toast fallbacks if unsupported.

---

## 🛠️ Tech Stack

### Frontend & UI
* **Framework**: Next.js (App Router)
* **Styling**: Tailwind CSS
* **Animations**: Framer Motion
* **Icons**: Lucide React
* **Notifications**: React Hot Toast

### Backend & AI
* **Database**: PostgreSQL (Supabase)
* **Authentication**: Supabase Auth
* **AI Orchestration**: Google Gemini API

---

## ⚙️ Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase API (Client-Side)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Supabase Admin Key (Server-Side)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# AI Configuration
GEMINI_API_KEY=AIzaSy...
```

---

## 🚀 Installation & Local Running

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/prajju661/ledger.git
   cd ledger
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Database Migration**:
   Apply SQL schemas located in `/supabase/` inside your Supabase SQL Editor in the following order to properly establish tables, indexes, and triggers:
   * `MIGRATION_ADD_FAMILY_SHARING.sql` (Initial core structures)
   * `MIGRATION_ADD_PROFESSIONAL_DASHBOARD.sql` (Work tasks & meetings schema triggers)
   * `MIGRATION_ADD_HOMEMAKER_DASHBOARD.sql` (Shopping lists, meal plans, household transactions)
   * `MIGRATION_ADD_ELDER_DASHBOARD.sql` (Medications tracking checklists & health vitals logs)
   * `MIGRATION_ADD_NOTIFICATION_SETTINGS.sql` (Per-user browser push notification toggles)

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

5. **Visit Application**:
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ☁️ Deployment Steps

### Supabase Setup
1. Create a new Supabase Project.
2. Run database migrations to provision tables (`profiles`, `items`, `routines`, `goals`, `chats`, `family_connections`, `shared_permissions`).
3. Enable Row Level Security (RLS) on all tables.

### Vercel Deployment
1. Import the GitHub repository into Vercel.
2. Link the repository to your Vercel project.
3. Configure the environment variables inside Vercel Dashboard under Project Settings.
4. Deploy the application. Vercel automatically builds compilation endpoints using App Router optimizations.
