-- Create UserCalendar table for storing user's Google Calendar preferences
CREATE TABLE IF NOT EXISTS "UserCalendar" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "calendarId" TEXT NOT NULL,
    "calendarName" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "backgroundColor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key to User table
    CONSTRAINT "UserCalendar_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    
    -- Unique constraint: one record per user per calendar
    CONSTRAINT "UserCalendar_userId_calendarId_key" UNIQUE ("userId", "calendarId")
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS "UserCalendar_userId_idx" ON "UserCalendar"("userId");
