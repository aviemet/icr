export function isWithinClockWindow(startsAt: Date | string, endsAt: Date | string, now: Date = new Date()): boolean {
	const start = new Date(startsAt)
	const end = new Date(endsAt)
	if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false

	const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
	const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)

	return start < dayEnd && end > dayStart
}
