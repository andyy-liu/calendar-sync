'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getUserCalendarList, refreshAccessToken } from '@/lib/google-calendar'
import { revalidatePath } from 'next/cache'

/**
 * Fetch and sync calendars from Google Calendar API to database
 */
export async function syncUserCalendars() {
    const session = await auth()

    if (!session?.user?.id) {
        throw new Error('Unauthorized')
    }

    // Get user's Google account
    const account = await prisma.account.findFirst({
        where: {
            userId: session.user.id,
            provider: 'google',
        },
    })

    if (!account || !account.access_token) {
        throw new Error('No Google account connected')
    }

    try {
        let accessToken = account.access_token

        // Check if token is expired
        if (account.expires_at && account.expires_at * 1000 < Date.now()) {
            if (account.refresh_token) {
                const refreshed = await refreshAccessToken(account.refresh_token)
                accessToken = refreshed.access_token

                // Update token in database
                await prisma.account.update({
                    where: {
                        provider_providerAccountId: {
                            provider: account.provider,
                            providerAccountId: account.providerAccountId,
                        },
                    },
                    data: {
                        access_token: refreshed.access_token,
                        expires_at: Math.floor(Date.now() / 1000) + refreshed.expires_in,
                    },
                })
            } else {
                throw new Error('No refresh token available')
            }
        }

        // Fetch calendars from Google
        const calendars = await getUserCalendarList(accessToken)

        // Upsert calendars to database
        for (const calendar of calendars) {
            await prisma.userCalendar.upsert({
                where: {
                    userId_calendarId: {
                        userId: session.user.id,
                        calendarId: calendar.id,
                    },
                },
                update: {
                    calendarName: calendar.summary,
                    isPrimary: calendar.primary || false,
                    backgroundColor: calendar.backgroundColor,
                },
                create: {
                    userId: session.user.id,
                    calendarId: calendar.id,
                    calendarName: calendar.summary,
                    isPrimary: calendar.primary || false,
                    backgroundColor: calendar.backgroundColor,
                    isEnabled: true, // Enable all calendars by default on first sync
                },
            })
        }

        revalidatePath('/dashboard')
        return { success: true, count: calendars.length }
    } catch (error) {
        console.error('Error syncing calendars:', error)
        throw new Error('Failed to sync calendars')
    }
}

/**
 * Get user's calendar preferences from database
 */
export async function getUserCalendarPreferences() {
    const session = await auth()

    if (!session?.user?.id) {
        throw new Error('Unauthorized')
    }

    const calendars = await prisma.userCalendar.findMany({
        where: {
            userId: session.user.id,
        },
        orderBy: [
            { isPrimary: 'desc' },
            { calendarName: 'asc' },
        ],
    })

    return calendars
}

/**
 * Update calendar enabled status
 */
export async function updateCalendarEnabled(calendarId: string, isEnabled: boolean) {
    const session = await auth()

    if (!session?.user?.id) {
        throw new Error('Unauthorized')
    }

    await prisma.userCalendar.updateMany({
        where: {
            userId: session.user.id,
            calendarId: calendarId,
        },
        data: {
            isEnabled,
        },
    })

    revalidatePath('/dashboard')
    return { success: true }
}
