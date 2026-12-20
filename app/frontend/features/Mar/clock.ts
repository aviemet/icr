export const CLOCK_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

export const normalizeClock = (value: string) => {
	const [hour = "", minute = ""] = value.split(":")
	return `${hour.padStart(2, "0")}:${minute.padStart(2, "0").slice(0, 2)}`
}

export const formatClock = (clock: string) => {
	const [hourText, minute] = clock.split(":")
	const hour = Number(hourText)
	const suffix = hour >= 12 ? "PM" : "AM"
	const displayHour = hour % 12 === 0 ? 12 : hour % 12
	return `${displayHour}:${minute} ${suffix}`
}
