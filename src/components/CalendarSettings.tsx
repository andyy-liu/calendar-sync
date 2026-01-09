'use client'

import { useState, useEffect } from 'react'
import { syncUserCalendars, getUserCalendarPreferences, updateCalendarEnabled } from '@/app/actions/calendar-settings'
import { Loader2, RefreshCw, Calendar as CalendarIcon } from 'lucide-react'

interface UserCalendar {
    id: string
    calendarId: string
    calendarName: string
    isEnabled: boolean
    isPrimary: boolean
    backgroundColor?: string | null
}

export function CalendarSettings() {
    const [calendars, setCalendars] = useState<UserCalendar[]>([])
    const [loading, setLoading] = useState(true)
    const [syncing, setSyncing] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const loadCalendars = async () => {
        try {
            setLoading(true)
            setError(null)
            const data = await getUserCalendarPreferences()
            setCalendars(data)
        } catch (err) {
            console.error('Error loading calendars:', err)
            setError('Failed to load calendars')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadCalendars()
    }, [])

    const handleSync = async () => {
        try {
            setSyncing(true)
            setError(null)
            await syncUserCalendars()
            await loadCalendars()
        } catch (err) {
            console.error('Error syncing calendars:', err)
            setError('Failed to sync calendars from Google')
        } finally {
            setSyncing(false)
        }
    }

    const handleToggle = async (calendarId: string, currentEnabled: boolean) => {
        try {
            // Optimistically update UI
            setCalendars(calendars.map(cal =>
                cal.calendarId === calendarId
                    ? { ...cal, isEnabled: !currentEnabled }
                    : cal
            ))

            await updateCalendarEnabled(calendarId, !currentEnabled)
        } catch (err) {
            console.error('Error updating calendar:', err)
            setError('Failed to update calendar')
            // Revert on error
            await loadCalendars()
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            </div>
        )
    }

    return (
        <div className="rounded-lg bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Calendar Settings</h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Select which calendars to include in availability calculations
                    </p>
                </div>
                <button
                    onClick={handleSync}
                    disabled={syncing}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {syncing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <RefreshCw className="h-4 w-4" />
                    )}
                    {syncing ? 'Syncing...' : 'Sync Calendars'}
                </button>
            </div>

            {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600">
                    {error}
                </div>
            )}

            {calendars.length === 0 ? (
                <div className="py-12 text-center">
                    <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-4 text-sm font-medium text-gray-900">No calendars found</h3>
                    <p className="mt-2 text-sm text-gray-600">
                        Click "Sync Calendars" to load your Google Calendars
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {calendars.map((calendar) => (
                        <div
                            key={calendar.id}
                            className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
                        >
                            <div className="flex items-center gap-3">
                                <div
                                    className="h-4 w-4 rounded-full border-2 border-gray-300"
                                    style={{
                                        backgroundColor: calendar.backgroundColor || '#4285f4',
                                    }}
                                />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-900">
                                            {calendar.calendarName}
                                        </span>
                                        {calendar.isPrimary && (
                                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800">
                                                Primary
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500">{calendar.calendarId}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => handleToggle(calendar.calendarId, calendar.isEnabled)}
                                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                    calendar.isEnabled ? 'bg-blue-600' : 'bg-gray-200'
                                }`}
                                role="switch"
                                aria-checked={calendar.isEnabled}
                            >
                                <span
                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                        calendar.isEnabled ? 'translate-x-5' : 'translate-x-0'
                                    }`}
                                />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-6 rounded-lg bg-blue-50 p-4">
                <p className="text-sm text-blue-900">
                    <strong>💡 Tip:</strong> Only enabled calendars will be used to calculate group availability.
                    Toggle calendars off if you want to exclude them (e.g., personal events, holidays).
                </p>
            </div>
        </div>
    )
}
