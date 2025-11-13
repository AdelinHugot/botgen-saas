# BotGen Setup Guide

## Backend Setup (Supabase)

### 1. Create the Tables in Supabase

Go to your Supabase SQL Editor and run the SQL from `DATABASE_SCHEMA.sql`:

```sql
-- See DATABASE_SCHEMA.sql for full schema
```

This will create:
- `chatbots` table - Store chatbot configurations
- `conversations` table - Store conversations
- `messages` table - Store chat messages

### 2. Enable Row Level Security (RLS)

The schema already includes RLS policies:
- **Public policies** for conversations and messages (needed for widget access)
- **User-specific policies** for chatbots (admin only can see their bots)

### 3. Update Supabase Keys (if needed)

The app currently uses these keys in `services/supabase.ts`:
- Supabase URL: `https://qzbeklyvegdaxmfpiwxs.supabase.co`
- Anon Key: (provided)

If you need to change them, update `services/supabase.ts`.

---

## Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Dev Server
```bash
npm run dev
```

The app will run on `http://localhost:3000`

---

## Features

### Authentication
- Sign Up / Sign In with Supabase Auth
- Protected dashboard routes
- Session persistence

### Dashboard (Admin)
- Create, read, update, delete chatbots
- View conversations per chatbot
- Copy embed code for widget
- Sign out

### Chat Widget (Public)
- Embeddable iframe on any website
- Visitor tracking (localStorage)
- Messages stored in Supabase
- N8N webhook integration ready

---

## Next Steps

### 1. Create N8N Workflow
- Set up a webhook in N8N
- Configure it in chatbot settings
- Widget will send messages to your webhook

### 2. Deploy
- Build: `npm run build`
- The dist folder is production-ready
- Deploy to Vercel, Netlify, or any static host

### 3. Database Backup
- Enable Point-in-Time Recovery in Supabase dashboard
- Regular backups are automatic

---

## Troubleshooting

### Can't sign in?
- Check that auth is enabled in Supabase project settings
- Check browser console for specific error

### Widget not loading?
- Make sure the chatbot ID is correct in the iframe URL
- Check browser console for CORS issues
- Verify the chatbot exists in database

### Messages not saving?
- Check RLS policies allow public inserts
- Verify Supabase keys are correct
- Check browser console for API errors

---

## File Structure

```
├── services/
│   ├── supabase.ts          # Supabase client initialization
│   ├── auth.ts              # Auth functions
│   └── api.ts               # Real API calls (replaces mock)
├── contexts/
│   └── AuthContext.tsx      # Auth state management
├── pages/
│   ├── AuthPage.tsx         # Login/signup page
│   ├── DashboardPage.tsx    # Admin dashboard
│   └── WidgetPage.tsx       # Public widget
├── components/
│   ├── ChatbotForm.tsx      # Create/edit chatbot
│   ├── ChatWidget.tsx       # Embedded widget
│   ├── ConversationView.tsx # View conversations
│   └── icons.tsx            # SVG icons
├── types.ts                 # TypeScript types
└── DATABASE_SCHEMA.sql      # Supabase schema
```

---

## Environment Variables (Optional)

If you want to add environment variables, create a `.env` file:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Then update `services/supabase.ts` to use them:

```typescript
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
```
