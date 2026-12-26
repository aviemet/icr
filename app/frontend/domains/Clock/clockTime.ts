export function formatClockTime(iso: string | null): string {
	if(!iso) return "-"
	return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
}

export function formatClockDateTime(iso: string | null): string {
	if(!iso) return "-"
	return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
}

/** The value a datetime-local input expects, in the browser's zone. */
export function toLocalDateTimeInput(iso: string | null): string {
	if(!iso) return ""
	const date = new Date(iso)
	const pad = (value: number) => String(value).padStart(2, "0")
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
