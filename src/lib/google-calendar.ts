import { google } from 'googleapis'

export interface CalendarEvent {
    id: string
    summary?: string | null
    start: string
    end: string
}

export interface GoogleCalendar {
    id: string
    summary: string // Display name
    primary?: boolean
    backgroundColor?: string
}

/**
 * Fetches user's calendar list from Google Calendar API
 */
export async function getUserCalendarList(
    accessToken: string
): Promise<GoogleCalendar[]> {
    try {
        const oauth2Client = new google.auth.OAuth2()
        oauth2Client.setCredentials({ access_token: accessToken })

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client })

        const response = await calendar.calendarList.list()
        const calendars = response.data.items || []

        return calendars.map((cal) => ({
            id: cal.id || '',
            summary: cal.summary || '',
            primary: cal.primary || false,
            backgroundColor: cal.backgroundColor || undefined,
        }))
    } catch (error) {
        console.error('Error fetching calendar list:', error)
        throw new Error('Failed to fetch calendar list')
    }
}

/**
 * Fetches calendar events from Google Calendar API (supports multiple calendars)
 */
export async function getCalendarEvents(
    accessToken: string,
    calendarIds: string[],
    timeMin: string,
    timeMax: string
): Promise<CalendarEvent[]> {
    try {
        const oauth2Client = new google.auth.OAuth2()
        oauth2Client.setCredentials({ access_token: accessToken })

        const calendar = google.calendar({ version: 'v3', auth: oauth2Client })

        // Fetch events from all calendars in parallel
        const allEventsPromises = calendarIds.map(async (calendarId) => {
            try {
                const response = await calendar.events.list({
                    calendarId,
                    timeMin,
                    timeMax,
                    singleEvents: true,
                    orderBy: 'startTime',
                })
                return response.data.items || []
            } catch (error) {
                console.error(`Error fetching events from calendar ${calendarId}:`, error)
                return []
            }
        })

        const allEventsArrays = await Promise.all(allEventsPromises)
        const events = allEventsArrays.flat()

        return events
            .filter((event) => event.start && event.end)
            .map((event) => ({
                id: event.id || '',
                summary: event.summary,
                start: event.start?.dateTime || event.start?.date || '',
                end: event.end?.dateTime || event.end?.date || '',
            }))
    } catch (error) {
        console.error('Error fetching calendar events:', error)
        throw new Error('Failed to fetch calendar events')
    }
}

/**
 * Refresh an expired access token
 */
export async function refreshAccessToken(refreshToken: string): Promise<{
    access_token: string
    expires_in: number
}> {
    try {
        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET
        )

        oauth2Client.setCredentials({ refresh_token: refreshToken })

        const { credentials } = await oauth2Client.refreshAccessToken()

        return {
            access_token: credentials.access_token || '',
            expires_in: credentials.expiry_date
                ? Math.floor((credentials.expiry_date - Date.now()) / 1000)
                : 3600,
        }
    } catch (error) {
        console.error('Error refreshing access token:', error)
        throw new Error('Failed to refresh access token')
    }
}
