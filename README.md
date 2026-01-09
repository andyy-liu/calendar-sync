# Group Availability Calendar

A Next.js web application that helps groups find times when everyone is free by integrating with Google Calendar.

## Features

- **Google OAuth Authentication** with calendar access
- **Group Management**: Create groups and share join links
- **Smart Availability**: Calculates times when all group members are free
- **14-Day View**: Visual calendar showing availability for the next 2 weeks
- **Privacy**: Event details remain private; only busy/free times are shown

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Server Actions
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5
- **APIs**: Google Calendar API

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Google OAuth credentials (Client ID and Secret)

## Setup Instructions

### 1. Clone and Install Dependencies

\`\`\`bash
cd calendar-sync
npm install
\`\`\`

### 2. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Calendar API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure the OAuth consent screen
6. Add authorized redirect URI: \`http://localhost:3000/api/auth/callback/google\`
7. Copy your **Client ID** and **Client Secret**

### 3. Set Up Database

#### Option A: Local PostgreSQL

\`\`\`bash
# Install PostgreSQL (macOS)
brew install postgresql@16
brew services start postgresql@16

# Create database
createdb calendar_sync
\`\`\`

#### Option B: Cloud Database (Supabase, Railway, etc.)

Create a PostgreSQL database instance and get the connection string.

### 4. Configure Environment Variables

Copy the example environment file and update it:

\`\`\`bash
cp .env.example .env
\`\`\`

Edit \`.env\` with your values:

\`\`\`env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/calendar_sync?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
\`\`\`

### 5. Initialize Database

\`\`\`bash
npx prisma db push
npx prisma generate
\`\`\`

### 6. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Creating a Group

1. Sign in with Google
2. Click **Create New Group**
3. Enter a group name
4. Share the join link with your team

### Joining a Group

1. Click the shared join link
2. Sign in with Google (grants calendar access)
3. You'll be added to the group automatically

### Viewing Availability

1. Navigate to a group from your dashboard
2. View the 14-day calendar grid
3. **Green cells** = everyone is free
4. **Gray cells** = someone is busy
5. Times shown are 8 AM - 8 PM by default

## Project Structure

\`\`\`
src/
├── app/
│   ├── actions/          # Server actions
│   │   ├── groups.ts     # Group CRUD operations
│   │   └── availability.ts  # Calendar data fetching
│   ├── api/auth/         # NextAuth API routes
│   ├── dashboard/        # User dashboard
│   ├── groups/[groupId]/ # Group view
│   ├── join/[groupId]/   # Join flow
│   └── page.tsx          # Landing page
├── components/           # React components
│   ├── AvailabilityCalendar.tsx
│   ├── CreateGroupButton.tsx
│   └── ShareLink.tsx
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Prisma client
│   ├── google-calendar.ts  # Google Calendar API
│   └── availability.ts   # Availability algorithm
├── types/                # TypeScript definitions
prisma/
└── schema.prisma         # Database schema
\`\`\`

## Database Schema

- **User**: User accounts
- **Account**: OAuth tokens (including Google refresh tokens)
- **Session**: User sessions
- **Group**: Groups created by users
- **GroupMember**: Many-to-many relationship between users and groups

## Algorithm

The availability calculation:

1. Fetches calendar events for all group members (14 days)
2. Flattens all busy times into a single timeline
3. Merges overlapping events
4. Inverts the timeline to find free slots
5. Filters for business hours (8 AM - 8 PM)
6. Returns times when ALL members are free

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project to Vercel
3. Add environment variables
4. Set up production database
5. Deploy

### Environment Variables for Production

Update these for production:
- \`NEXTAUTH_URL\`: Your production URL
- \`NEXTAUTH_SECRET\`: Strong random string
- \`DATABASE_URL\`: Production database connection string
- Update Google OAuth redirect URIs to include production URL

## Troubleshooting

### Database Connection Error

- Verify \`DATABASE_URL\` is correct
- Ensure PostgreSQL is running
- Check firewall/network settings

### Google Calendar Permission Denied

- Verify OAuth credentials are correct
- Check that redirect URIs match exactly
- Ensure Google Calendar API is enabled
- Re-authenticate to grant calendar permissions

### Token Expired Errors

- The app automatically refreshes tokens using refresh_token
- If issues persist, users should re-authenticate

## License

MIT
