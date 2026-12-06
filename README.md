# 💰 FinancePulse AI

A modern, AI-powered financial management web application built with **Next.js 16**, featuring intelligent categorization, real-time analytics, and personalized financial insights.

![FinancePulse AI](https://img.shields.io/badge/16.4.6-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.3.1-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-38B2AC?style=for-the-badge&logo=tailwind-css)

## ✨ Features

### 🤖 AI-Powered Intelligence

- **Smart Categorization**: AI automatically suggests expense categories based on descriptions
- **Financial Insights**: Personalized recommendations and spending pattern analysis
- **Interactive AI Chat**: Get detailed explanations and advice for any insight

### 💼 Core Functionality

- **Expense Tracking**: Add, edit, and delete expenses with ease
- **Real-time Charts**: Beautiful visualizations using Chart.js
- **Statistics Dashboard**: Comprehensive spending analytics
- **Expense History**: Complete transaction history with search and filter

### 🎨 Modern UI/UX

- **Light & Dark Mode**: Seamless theme switching with smooth transitions
- **Fully Responsive**: Optimized for all screen sizes
- **Beautiful Animations**: Smooth interactions and hover effects
- **Gradient Designs**: Modern card layouts with backdrop blur effects

### 🔐 Authentication & Security

- **Multiple Login Options**: Google, GitHub, Facebook, or email/password
- **Secure Sessions**: Managed by Clerk authentication
- **User Profiles**: Personalized dashboards with user information

## 🛠️ Tech Stack

### Frontend

- **[Next.js 16](https://nextjs.org)** - React framework with App Router
- **[React 19](https://react.dev)** - Latest React with concurrent features
- **[TypeScript](https://typescriptlang.org)** - Type-safe development
- **[Tailwind CSS](https://tailwindcss.com)** - Utility-first CSS framework
- **[Chart.js](https://chartjs.org)** - Beautiful charts and visualizations

### Backend & Database

- **[Neon](https://get.neon.com/0pFcBSF)** - Serverless PostgreSQL database
- **[Prisma](https://prisma.io)** - Type-safe database ORM
- **Server Actions** - Direct server functions in Next.js

### AI & Authentication

- **[Groq](https://console.groq.com)** - Direct AI inference using the Free plan
- **[Clerk](https://go.clerk.com/WSe7K8F)** - Complete authentication solution
- **OpenAI Compatible API** - For intelligent expense categorization

### Deployment

- **[Vercel](https://vercel.com)** - Serverless deployment platform

## 🚀 Getting Started

### Prerequisites

- Node.js 20.9+
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/FaizzE/financepulse-ai.git
   cd financepulse-ai
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:

   ```env
   # Database
   DATABASE_URL="your-neon-database-url"

   # Clerk Authentication
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your-clerk-publishable-key"
   CLERK_SECRET_KEY="your-clerk-secret-key"
   NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
   NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL="/"
   NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL="/"

   # Groq AI (server only)
   GROQ_API_KEY="your-groq-api-key"
   GROQ_MODEL="openai/gpt-oss-120b"

   # App URL
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Groq setup for a personal project

1. Create an account at [Groq Console](https://console.groq.com) and remain on the **Free plan**. This project does not activate billing or fall back to another paid provider.
2. Create a key at [API Keys](https://console.groq.com/keys). Save it in your local, git-ignored `.env`:

   ```env
   GROQ_API_KEY="your-groq-api-key"
   GROQ_MODEL="openai/gpt-oss-120b"
   ```

3. Restart `npm run dev` after adding or changing the key. For a deployed app, set the same variables in the host's server environment and redeploy. Never use a `NEXT_PUBLIC_` prefix for the key.
4. Sign in and test a category suggestion, AI insights, and an expanded answer. Without a key, expense tracking still works and AI insights show a setup message.

The integration reuses the existing compatible SDK and calls only `api.groq.com`. Gemini and OpenRouter keys are no longer used. Strict JSON schemas and runtime checks reject missing fields, unknown categories, empty answers, and truncated responses. The model receives calculated spending totals and actual expense dates, but generated recommendations can still be mistaken.

Successful responses are cached for ten minutes in each running server instance, with concurrent identical requests sharing one call. Insight and answer caches are scoped to the authenticated user and the supplied records. Adding or deleting an expense changes the cache key; restarting or scaling the server can clear the cache. Quota errors are not cached as successful insights. The Free plan still has provider rate/token limits.

Run the integration regression tests with `npm test`. These use mocked provider responses and never consume API quota. A live check requires your own Groq key.

### Neon connection handling

For Neon connection URLs, the app supplies 15-second connection and pool timeouts when the URL does not already specify them. This gives a sleeping compute time to start; it does not bypass network failures or an inactive Neon project. Server logs retain the operation and Prisma error code without logging query arguments or inspecting third-party error stacks. Restart the dev server after connection configuration changes.

## 📊 Database Schema

The application uses a simple yet effective database schema:

- **User**: Stores user information from Clerk
- **Record**: Stores expense transactions with categories and amounts

## 🎯 Key Features Walkthrough

### 1. Smart Expense Adding

- Enter description, date, and amount
- Click the ✨ button for AI category suggestions
- Manual category selection from predefined options

### 2. AI Insights Dashboard

- Real-time spending pattern analysis
- Categorized insights: warnings, tips, success, info
- Interactive expandable AI explanations
- Confidence scores for each insight

### 3. Visual Analytics

- Interactive Chart.js charts
- Daily, weekly, and monthly views
- Color-coded spending categories
- Responsive design for all devices

### 4. Expense Management

- Complete transaction history
- Search and filter capabilities
- One-click expense deletion
- Real-time updates across all components


---

<div align="center">

  <h3>Crafted with 💙 by Faizul I.</h3>

  <p><i>Building the future of fintech with Next.js and AI.</i></p>

  <a href="https://github.com/FaizzE">
    <img src="https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" />
  </a>
  <a href="https://www.linkedin.com/in/faizule">
    <img src="https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" />
  </a>
  <a href="mailto:theraat72@gmail.com">
    <img src="https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" />
  </a>

</div>
