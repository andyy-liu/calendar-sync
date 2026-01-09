'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getCalendarEvents, refreshAccessToken } from '@/lib/google-calendar'
import { calculateFreeSlots, eventsToБusySlots, BusySlot, FreeSlot } from '@/lib/availability'

export interface GroupAvailability {
    groupId: string
    groupName: string
    dateRange: {
        start: string
        end: string
    }
    freeSlots: FreeSlot[]
    memberCount: number
}

/**
 * Get group availability for the next 14 days
 */
export async function getGroupAvailability(groupId: string): Promise<GroupAvailability | null> {
    const session = await auth()

    if (!session?.user?.id) {
        throw new Error('Unauthorized')
    }

    // Get group with members
    const group = await prisma.group.findFirst({
        where: {
            id: groupId,
            members: {
                some: {
                    userId: session.user.id,
                },
            },
        },
        include: {
            members: {
                include: {
                    user: {
                        include: {
                            accounts: {
                                where: {
                                    provider: 'google',
                                },
                            },
                        },
                    },
                },
            },
        },
    })

    if (!group) {
        return null
    }

    // Calculate date range (next 14 days)
    const now = new Date()
    const timeMin = now.toISOString()
    const timeMax = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString()

    // Collect all busy slots from all members
    const allBusySlots: BusySlot[] = []

    for (const member of group.members) {
        const account = member.user.accounts[0]

        if (!account || !account.access_token) {
            console.warn(`No Google account found for user ${member.user.email}`)
            continue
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
                    console.warn(`No refresh token for user ${member.user.email}`)
                    continue
                }
            }

            // Fetch user's enabled calendars
            const userCalendars = await prisma.userCalendar.findMany({
                where: {
                    userId: member.userId,
                    isEnabled: true,
                },
            })

            const calendarIds = userCalendars.length > 0
                ? userCalendars.map(c => c.calendarId)
                : ['primary'] // Fallback to primary if no calendars selected

            // Fetch calendar events from all enabled calendars
            const events = await getCalendarEvents(accessToken, calendarIds, timeMin, timeMax)
            const busySlots = eventsToБusySlots(events, member.userId)
            allBusySlots.push(...busySlots)
        } catch (error) {
            console.error(`Error fetching events for user ${member.user.email}:`, error)
            // Continue with other members even if one fails
        }
    }

    // Calculate free slots
    const freeSlots = calculateFreeSlots(
        allBusySlots,
        new Date(timeMin),
        new Date(timeMax),
        true // Business hours only
    )

    return {
        groupId: group.id,
        groupName: group.name,
        dateRange: {
            start: timeMin,
            end: timeMax,
        },
        freeSlots,
        memberCount: group.members.length,
    }
}
