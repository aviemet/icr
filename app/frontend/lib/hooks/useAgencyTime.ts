import { useMemo } from "react"

import { usePageProps } from "./usePageProps"

type TimeInput = string | Date | null | undefined

export interface AgencyTime {
	timeZone: string
	time: (value: TimeInput) => string
	dateTime: (value: TimeInput) => string
	date: (value: TimeInput) => string
	dayKey: (value: TimeInput) => string
	clock: (value: TimeInput) => string
}

const toDate = (value: TimeInput) => {
	if(!value) return null
	const date = value instanceof Date ? value : new Date(value)
	return Number.isNaN(date.getTime()) ? null : date
}

const partsRecord = (formatter: Intl.DateTimeFormat, date: Date) => {
	return formatter.formatToParts(date).reduce<Record<string, string>>((record, part) => {
		record[part.type] = part.value
		return record
	}, {})
}

export function useAgencyTime(): AgencyTime {
	const { settings } = usePageProps()
	const timeZone = settings?.default_timezone || Intl.DateTimeFormat().resolvedOptions().timeZone

	return useMemo(() => {
		const timeFormatter = new Intl.DateTimeFormat(undefined, { timeZone, hour: "numeric", minute: "2-digit" })
		const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
			timeZone,
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
		})
		const dateFormatter = new Intl.DateTimeFormat(undefined, { timeZone, month: "short", day: "numeric", year: "numeric" })
		const partsFormatter = new Intl.DateTimeFormat("en-US", {
			timeZone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		})

		const format = (formatter: Intl.DateTimeFormat) => (value: TimeInput) => {
			const date = toDate(value)
			return date ? formatter.format(date) : ""
		}

		const parts = (value: TimeInput) => {
			const date = toDate(value)
			return date ? partsRecord(partsFormatter, date) : null
		}

		return {
			timeZone,
			time: format(timeFormatter),
			dateTime: format(dateTimeFormatter),
			date: format(dateFormatter),
			dayKey: (value: TimeInput) => {
				const record = parts(value)
				return record ? `${record.year}-${record.month}-${record.day}` : ""
			},
			clock: (value: TimeInput) => {
				const record = parts(value)
				return record ? `${record.hour}:${record.minute}` : ""
			},
		}
	}, [timeZone])
}
