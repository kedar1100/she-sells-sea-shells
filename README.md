# She Sells Sea Shells

An AI-powered sales practice platform for individual reps and job-seekers. Roleplay cold calls, product pitches, and objection handling with AI buyers, then get scored with specific feedback on your technique.

## Features

- **4 Practice Scenarios** - Cold Call, Product Pitch, Objection Handling, Interview Prep
- **4 AI Buyer Personalities** - Friendly, Skeptical, Busy, Resistant
- **AI-Powered Roleplay** - Realistic conversations powered by Google Gemini
- **Instant Scoring** - Get rated on Opening, Objection Handling, Pacing, and Closing with detailed feedback
- **Voice Input & Output** - Use your microphone or hear the AI buyer speak
- **Progress Dashboard** - Track your sessions and average scores over time
- **Secure** - Each user can only access their own sessions

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Next.js 16, TypeScript, Tailwind CSS v4 |
| AI          | Google Gemini API (`gemini-3.1-flash-lite`) |
| Database    | PostgreSQL (Neon / local) + Prisma 7   |
| Auth        | Custom JWT with `jose`              |
| Voice       | Web Speech API (browser-native)     |
| Deployment  | Vercel-ready                        |

## Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database ([Neon](https://neon.tech) free tier works)
- A Google Gemini API key ([aistudio.google.com](https://aistudio.google.com))

### Setup

1. **Clone the repo**

```bash
git clone https://github.com/YOUR_USERNAME/she-sells-sea-shells.git
cd she-sells-sea-shells
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
DATABASE_URL="your-postgresql-connection-string"

# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
AUTH_SECRET="your-generated-secret"

NEXTAUTH_URL="http://localhost:3000"

GOOGLE_GEMINI_API_KEY="your-gemini-api-key"
```

4. **Initialize the database**

```bash
npx prisma migrate dev --name init
```

5. **Start the dev server**

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## How It Works

1. **Sign up** for a free account
2. **Pick a scenario** (Cold Call, Product Pitch, etc.)
3. **Choose a buyer personality** (Friendly, Skeptical, Busy, or Resistant)
4. **Start chatting** with the AI buyer - pitch your product, handle objections
5. **End the session** and get an AI-generated score with specific feedback
6. **Track your progress** on the dashboard

## Environment Variables

| Variable            | Required | Description                                      |
|---------------------|----------|--------------------------------------------------|
| `DATABASE_URL`      | Yes      | PostgreSQL connection string                     |
| `AUTH_SECRET`       | Yes      | Random secret for signing session cookies        |
| `NEXTAUTH_URL`      | Yes      | Base URL (use `http://localhost:3000` for dev)   |
| `GOOGLE_GEMINI_API_KEY` | Yes  | Google Gemini API key                            |

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── login/page.tsx              # Login
│   ├── register/page.tsx           # Register
│   ├── practice/
│   │   ├── page.tsx                # Scenario + buyer selection
│   │   └── [sessionId]/page.tsx    # Active practice session (chat)
│   ├── results/[sessionId]/page.tsx # AI scoring + feedback
│   ├── dashboard/page.tsx          # Progress tracking
│   ├── actions/auth.ts             # Server actions for auth
│   └── api/
│       ├── chat/route.ts           # AI roleplay endpoint
│       ├── practice/route.ts       # Session creation
│       ├── practice/history/route.ts
│       └── score/route.ts          # AI scoring endpoint
├── lib/
│   ├── gemini.ts                   # Google Gemini integration
│   ├── prisma.ts                   # Database client
│   └── auth.ts                     # JWT session management
├── types/index.ts                  # Shared TypeScript types
└── proxy.ts                        # Route protection (auth middleware)
```

## License

MIT
