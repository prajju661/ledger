# 🧠 LifeLedger AI

An AI-powered personal life management application that helps users organize their daily life, track important items, manage routines, log activities, and interact with an AI assistant—all from one dashboard.

---

## 🚀 Live Demo

**Live Application:** https://lifeledger-ai.vercel.app

---

## 📌 Features

- 🔐 Secure User Authentication using Supabase
- 👤 User Profile & Settings
- 📦 WhereDidItGo – Track important items
- 🔄 Repeat – Manage daily, weekly, and custom routines
- 📝 LifeLog – Record important activities
- 🤖 LifeGuide AI – AI-powered assistant for productivity and life management
- 📊 Dashboard with user statistics
- 📱 Responsive UI for desktop and mobile
- ☁️ Cloud database using PostgreSQL (Supabase)

---

## 🛠️ Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- Supabase
- PostgreSQL
- Supabase Authentication

### Deployment
- Vercel

### Version Control
- GitHub

---

## 🤖 AI Tools Used

This project was developed with assistance from AI tools including:

- ChatGPT
- Kiro IDE

AI was used for:
- Code generation
- Debugging
- UI improvements
- Feature implementation
- Deployment support

---

## 📂 Project Structure

```
app/
components/
lib/
types/
public/
middleware.ts
```

---

## ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/prajju661/ledger.git
```

Go to the project folder

```bash
cd ledger
```

Install dependencies

```bash
npm install
```

Create a `.env.local` file

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url

NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Run the development server

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

## 📸 Screenshots

Add screenshots here:

- Home Page
- Dashboard
- AI Chat
- WhereDidItGo
- Repeat
- LifeLog
- Settings

---

## 📖 How It Works

1. Users create an account or log in.
2. The dashboard displays an overview of user data.
3. Users can:
   - Manage important items
   - Track routines
   - Record activities
   - Chat with the AI assistant
4. All data is securely stored in Supabase.

---

## 🌐 Deployment

Frontend:
- Vercel

Backend:
- Supabase

Database:
- PostgreSQL

---

## 👨‍💻 Author

**Prajvalitha**

---

## 📄 License

This project was developed for educational purposes as part of the OnlyAI Academy Full Stack AI Program.
