import { ClockEntryRecord, ClockShiftRecord } from "./clockApi"
import { OfflinePunch, OfflineShift } from "./offlineQueue"

export function waitingPunches(punches: OfflinePunch[]): OfflinePunch[] {
	return punches.filter(punch => punch.rejection === undefined)
}

export function hasWaiting(punches: OfflinePunch[], action: OfflinePunch["action"], shiftId: string): boolean {
	return waitingPunches(punches).some(punch => punch.action === action && punch.shiftId === shiftId)
}

/** The shift the employee is on right now, counting punches this device has yet to send. */
export function activeShiftId(activeEntry: ClockEntryRecord | null, punches: OfflinePunch[]): string | null {
	if(activeEntry && !hasWaiting(punches, "clock_out", activeEntry.shift_id)) return activeEntry.shift_id

	const openClockIn = waitingPunches(punches).find(
		punch => punch.action === "clock_in" && !hasWaiting(punches, "clock_out", punch.shiftId),
	)
	return openClockIn?.shiftId ?? null
}

export function offlineShifts(shifts: ClockShiftRecord[], userId: string): OfflineShift[] {
	return shifts.flatMap((shift) => {
		if(!shift.starts_at || !shift.ends_at) return []
		const state = !shift.clock_entry ? "ready" : shift.clock_entry.status === "clocked_in" ? "clocked_in" : "done"
		return [{ id: shift.id, userId, startsAt: shift.starts_at, endsAt: shift.ends_at, state }]
	})
}
