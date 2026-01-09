import { CalendarEvent } from './google-calendar'

export interface BusySlot {
    start: Date
    end: Date
    userId: string
}

export interface FreeSlot {
    start: Date
    end: Date
}

/**
 * Calculate free time slots from busy events
 */
export function calculateFreeSlots(
    busySlots: BusySlot[],
    startDate: Date,
    endDate: Date,
    businessHoursOnly: boolean = true
): FreeSlot[] {
    const freeSlots: FreeSlot[] = []

    // Sort busy slots by start time
    const sortedBusy = busySlots
        .map((slot) => ({
            start: new Date(slot.start),
            end: new Date(slot.end),
        }))
        .sort((a, b) => a.start.getTime() - b.start.getTime())

    // Merge overlapping busy slots
    const mergedBusy: { start: Date; end: Date }[] = []
    sortedBusy.forEach((slot) => {
        if (mergedBusy.length === 0) {
            mergedBusy.push(slot)
        } else {
            const last = mergedBusy[mergedBusy.length - 1]
            if (slot.start <= last.end) {
                // Overlapping or adjacent, merge
                last.end = new Date(Math.max(last.end.getTime(), slot.end.getTime()))
            } else {
                mergedBusy.push(slot)
            }
        }
    })

    // Generate free slots between busy slots
    let currentDate = new Date(startDate)

    mergedBusy.forEach((busySlot) => {
        if (currentDate < busySlot.start) {
            freeSlots.push({
                start: new Date(currentDate),
                end: new Date(busySlot.start),
            })
        }
        currentDate = new Date(Math.max(currentDate.getTime(), busySlot.end.getTime()))
    })

    // Add final free slot if there's time remaining
    if (currentDate < endDate) {
        freeSlots.push({
            start: new Date(currentDate),
            end: new Date(endDate),
        })
    }

    // Filter for business hours (8 AM - 8 PM) if requested
    if (businessHoursOnly) {
        return filterBusinessHours(freeSlots)
    }

    return freeSlots
}

/**
 * Filter slots to only include business hours (8 AM - 8 PM)
 */
function filterBusinessHours(slots: FreeSlot[]): FreeSlot[] {
    const filtered: FreeSlot[] = []

    slots.forEach((slot) => {
        const slotStart = new Date(slot.start)
        const slotEnd = new Date(slot.end)

        // Process each day in the slot
        let currentDay = new Date(slotStart)
        currentDay.setHours(0, 0, 0, 0)

        while (currentDay <= slotEnd) {
            const dayStart = new Date(currentDay)
            dayStart.setHours(8, 0, 0, 0)

            const dayEnd = new Date(currentDay)
            dayEnd.setHours(20, 0, 0, 0)

            const effectiveStart = new Date(Math.max(slotStart.getTime(), dayStart.getTime()))
            const effectiveEnd = new Date(Math.min(slotEnd.getTime(), dayEnd.getTime()))

            if (effectiveStart < effectiveEnd) {
                filtered.push({
                    start: effectiveStart,
                    end: effectiveEnd,
                })
            }

            // Move to next day
            currentDay.setDate(currentDay.getDate() + 1)
            currentDay.setHours(0, 0, 0, 0)
        }
    })

    return filtered
}

/**
 * Convert calendar events to busy slots
 */
export function eventsToБusySlots(
    events: CalendarEvent[],
    userId: string
): BusySlot[] {
    return events.map((event) => ({
        start: new Date(event.start),
        end: new Date(event.end),
        userId,
    }))
}
