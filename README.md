# 🧠 LifeLedger AI

> **Talk to your life. Or tap to manage it.**

LifeLedger AI is an intelligent AI-powered personal life management platform that helps users organize daily life, manage routines, track important items, plan goals, collaborate with family members, and receive personalized AI assistance.

Built using **Next.js**, **Supabase**, and **Google Gemini AI**, the platform provides a role-based experience for **Children**, **Professionals**, **Homemakers**, and **Elders**, making life management simpler and smarter.

---

# 🌐 Live Demo

🔗 **Live Application:**  
https://lifeledger-ai.vercel.app

---

# 📸 Screenshots

| Login | Dashboard |
|--------|-----------|
<img width="1920" height="966" alt="image" src="https://github.com/user-attachments/assets/0cb0bce6-4582-4f45-a064-b981a63bd3a3" />

| Home maker dashboard | Child Dashboard |
|---------|-----------------|
| <img width="1920" height="917" alt="image" src="https://github.com/user-attachments/assets/fcefe0c9-12d5-4bd0-a4a5-17b81deb08c8" /> |
 | <img width="1920" height="914" alt="image" src="https://github.com/user-attachments/assets/dcfd45d7-f4e3-4e0a-815d-456e2e38de96" /> |

| Professional Dashboard | Elder Dashboard |
|-------------------------|-----------------|
| <img width="1918" height="914" alt="image" src="https://github.com/user-attachments/assets/25de4360-1618-4f0e-93c9-99ebf43ea37e" /> |
 |<img width="1920" height="967" alt="image" src="https://github.com/user-attachments/assets/0c813a42-10f8-4b02-be3f-12dae1da8b35" /> |

---

# ✨ Features

## 🔐 Authentication

- Secure Email & Password Login
- Google Sign-In
- Supabase Authentication
- Protected Routes
- User Profile Management

---

## 👤 Role-Based Dashboards

LifeLedger AI automatically customizes the interface based on the selected user type.

### 👶 Child

- Homework Tracker
- Study Progress
- Achievements
- AI Study Tips
- Goal Planner

---

### 💼 Professional

- Work Tasks
- Meeting Management
- Productivity Tracker
- AI Schedule Planning

---

### 🏡 Homemaker

- Shopping Lists
- Meal Planner
- Household Budget
- AI Household Suggestions

---

### 👵 Elder

- Medication Tracker
- Health Metrics
- Emergency Mode
- AI Health Recommendations

---

# 🤖 AI Features

## 🧠 Unified AI Assistant

Provides personalized responses using:

- Goals
- Tasks
- Routines
- Life Logs
- Family Sharing
- User Role
- Health Information
- Activity History

---

## 📅 AI Day Planner

Generates a structured schedule including:

- 🌅 Morning
- ☀️ Afternoon
- 🌇 Evening
- ⭐ Priorities
- ☕ Breaks
- 💡 Recommendations

---

## 🎯 AI Goal Planner

Converts natural language goals into:

- Milestones
- Tasks
- Deadlines
- Progress Tracking

---

## 💬 AI Quick Actions

One-click AI actions like:

- Plan My Day
- Weekly Summary
- Productivity Review
- Goal Suggestions

---

## 🔍 Smart Search

Search naturally using AI.

Example:

> "Where is my passport?"

The AI intelligently searches stored items and provides accurate results.

---

## 🎤 Voice Interaction

Supports browser speech recognition.

Features:

- Voice Input
- Speech-to-Text
- Auto Send
- Voice Status Indicator

Supported Browsers:

- ✅ Chrome
- ✅ Edge
- ✅ Brave

---

# 📦 Core Features

## 📍 WhereDidItGo

Store and retrieve important item locations.

Examples:

- Passport
- Documents
- Keys
- Certificates

---

## 🔁 Smart Routines

Create:

- Daily
- Weekly
- Monthly
- Custom routines

---

## 📝 LifeLog

Maintain a searchable history of:

- Completed tasks
- Activities
- Important events

---

## 👨‍👩‍👧 Family Sharing

Invite family members.

Share:

- Goals
- Routines
- Emergency Contacts
- Medication Details

Accept or decline invitations securely.

---

## 🚨 Emergency Mode

Special interface for elder users.

Includes:

- Emergency Contacts
- Medical Information
- Medication Schedule
- Health Tracking

---

## 🔔 Browser Notifications

Receive reminders for:

- Goals
- Meetings
- Homework
- Medicines
- Shopping
- Meals
- Daily Routines

---

# 🎨 Dynamic Themes

Each role has its own visual experience.

| Role | Theme |
|------|------|
| 👶 Child | Blue & Yellow |
| 💼 Professional | Indigo & Emerald |
| 🏡 Homemaker | Green & Amber |
| 👵 Elder | Royal Blue & Coral |

---

# 🛠 Tech Stack

## Frontend

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Framer Motion

---

## Backend

- Supabase
- PostgreSQL
- Row Level Security (RLS)

---

## Authentication

- Supabase Auth
- Google OAuth

---

## AI

- Google Gemini API

---

## Notifications

- React Hot Toast
- Browser Notification API
- Service Worker

---

## Deployment

- Vercel
- Supabase

---

# 🏗 Project Architecture

```
                    User
                      │
                      ▼
              Next.js Frontend
                      │
      ┌───────────────┴───────────────┐
      ▼                               ▼
 Google Gemini API            Supabase Backend
                                      │
                 ┌────────────────────┼───────────────────┐
                 ▼                    ▼                   ▼
          Authentication         PostgreSQL            Storage
```

---

# ⚙ Environment Variables

Create a `.env.local` file.

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL

NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

NEXT_PUBLIC_APP_URL=http://localhost:3000

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

---

# 🚀 Installation

Clone the repository.

```bash
git clone https://github.com/prajju661/ledger.git
```

Go to the project.

```bash
cd ledger
```

Install dependencies.

```bash
npm install
```

Create `.env.local` and configure environment variables.

Run all SQL migration files located inside the `supabase/` folder using the Supabase SQL Editor.

Start the development server.

```bash
npm run dev
```

Visit

```
http://localhost:3000
```

---

# ☁ Deployment

## Supabase

- Create a Supabase project.
- Run all SQL migration files.
- Enable Row Level Security (RLS).
- Configure Authentication providers.

---

## Vercel

- Import the GitHub repository.
- Configure environment variables.
- Deploy the project.

---

# 🚀 Future Enhancements

- 📱 Mobile App
- 📅 Google Calendar Integration
- ⌚ Smart Watch Support
- 📊 Advanced AI Analytics
- 🌍 Multi-language Support
- 📍 GPS Location Support
- 🔥 Firebase Push Notifications
- 📄 AI-generated Reports
- 📈 Productivity Insights
- 📴 Offline Mode (PWA)

---

# 📄 License

This project is intended for educational, learning, and portfolio purposes.

---

# 👩‍💻 Developer

**Srisailam Prajvalitha**
