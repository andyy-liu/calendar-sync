'use client'

import { useEffect, useState } from 'react'
import { getGroupAvailability } from '@/app/actions/availability'
import { Loader2 } from 'lucide-react'

interface FreeSlot {
  start: Date
  end: Date
}

interface GroupAvailability {
  groupId: string
  groupName: string
  dateRange: {
    start: string
    end: string
  }
  freeSlots: FreeSlot[]
  memberCount: number
}

export function AvailabilityCalendar({ groupId }: { groupId: string }) {
  const [availability, setAvailability] = useState<GroupAvailability | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchAvailability() {
      setLoading(true)
      setError(null)
      try {
        const data = await getGroupAvailability(groupId)
        if (data) {
          // Convert string dates back to Date objects
          const processedData = {
            ...data,
            freeSlots: data.freeSlots.map(slot => ({
              start: new Date(slot.start),
              end: new Date(slot.end),
            })),
          }
          setAvailability(processedData)
        } else {
          setError('Failed to load availability')
        }
      } catch (err) {
        console.error('Error fetching availability:', err)
        setError('Failed to load availability')
      } finally {
        setLoading(false)
      }
    }

    fetchAvailability()
  }, [groupId])

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg bg-white p-12 shadow-sm">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-4 text-gray-600">Loading availability...</p>
        </div>
      </div>
    )
  }

  if (error || !availability) {
    return (
      <div className="rounded-lg bg-white p-12 text-center shadow-sm">
        <p className="text-red-600">{error || 'Failed to load availability'}</p>
      </div>
    )
  }

  // Generate 14-day view
  const startDate = new Date(availability.dateRange.start)
  const days: Date[] = []
  for (let i = 0; i < 14; i++) {
    const day = new Date(startDate)
    day.setDate(startDate.getDate() + i)
    days.push(day)
  }

  // Business hours: 8 AM - 8 PM (12 hours)
  const hours = Array.from({ length: 12 }, (_, i) => i + 8)

  // Check if a time slot is free
  const isSlotFree = (day: Date, hour: number) => {
    const slotStart = new Date(day)
    slotStart.setHours(hour, 0, 0, 0)
    const slotEnd = new Date(day)
    slotEnd.setHours(hour + 1, 0, 0, 0)

    return availability.freeSlots.some(
      (slot) => slot.start <= slotStart && slot.end >= slotEnd
    )
  }

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Group Availability (Next 14 Days)
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Showing times when all {availability.memberCount} members are free
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <div className="grid" style={{ gridTemplateColumns: `80px repeat(${days.length}, minmax(60px, 1fr))` }}>
            {/* Header row with dates */}
            <div className="sticky left-0 z-10 bg-white"></div>
            {days.map((day, i) => (
              <div
                key={i}
                className="border-b border-l border-gray-200 p-2 text-center"
              >
                <div className="text-xs font-medium text-gray-600">
                  {day.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {day.getDate()}
                </div>
              </div>
            ))}

            {/* Time slots */}
            {hours.map((hour) => (
              <>
                <div
                  key={`label-${hour}`}
                  className="sticky left-0 z-10 border-b border-gray-200 bg-white p-2 text-right text-xs font-medium text-gray-600"
                >
                  {hour % 12 === 0 ? 12 : hour % 12} {hour < 12 ? 'AM' : 'PM'}
                </div>
                {days.map((day, i) => {
                  const isFree = isSlotFree(day, hour)
                  return (
                    <div
                      key={`${i}-${hour}`}
                      className={`border-b border-l border-gray-200 p-1 transition-colors ${
                        isFree
                          ? 'bg-green-100 hover:bg-green-200'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      title={
                        isFree
                          ? `Free at ${hour}:00 - ${hour + 1}:00`
                          : `Busy at ${hour}:00 - ${hour + 1}:00`
                      }
                    >
                      <div className="h-8"></div>
                    </div>
                  )
                })}
              </>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-green-100 border border-green-200"></div>
          <span className="text-gray-700">Everyone is free</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded bg-gray-50 border border-gray-200"></div>
          <span className="text-gray-700">Someone is busy</span>
        </div>
      </div>
    </div>
  )
}
