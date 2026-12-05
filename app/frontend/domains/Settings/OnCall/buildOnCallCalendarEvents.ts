import dayjs from "dayjs"

import { type BaseCalendarEvent } from "@/components/Calendar"
import { vars } from "@/lib"
import { ensureDate } from "@/lib/dates"

import { buildOnCallGaps } from "./buildOnCallGaps"
import { ON_CALL_PERIOD_SOURCE } from "./settingsPanel"

interface BuildOnCallCalendarEventsOptions {
	assignedLabel: string
	unassignedLabel: string
}

export function allDayBounds(startsAt: Date, endsAt: Date): { start: Date, end: Date } {
	const start = dayjs(startsAt).startOf("day")
	let endExclusive = dayjs(endsAt).startOf("day")
	if(!endExclusive.isAfter(start)) {
		endExclusive = start.add(1, "day")
	}

	return {
		start: start.toDate(),
		end: endExclusive.subtract(1, "millisecond").toDate(),
	}
}

export function buildOnCallCalendarEvents(
	periods: Schema.OnCallPeriod[],
	{ assignedLabel, unassignedLabel }: BuildOnCallCalendarEventsOptions,
): BaseCalendarEvent[] {
	const shiftEvents = periods.map((period): BaseCalendarEvent => {
		const isAssigned = period.source === ON_CALL_PERIOD_SOURCE.override
		const bounds = allDayBounds(ensureDate(period.starts_at), ensureDate(period.ends_at))

		return {
			id: period.id,
			title: isAssigned ? `${period.employee_name} (${assignedLabel})` : period.employee_name,
			start: bounds.start,
			end: bounds.end,
			allDay: true,
			color: period.employee_color ?? vars.colors.gray[6],
		}
	})

	const gapEvents = buildOnCallGaps(periods).map((gap): BaseCalendarEvent => {
		const bounds = allDayBounds(gap.startsAt, gap.endsAt)

		return {
			id: gap.id,
			title: unassignedLabel,
			start: bounds.start,
			end: bounds.end,
			allDay: true,
			color: vars.colors.orange[7],
		}
	})

	return [...shiftEvents, ...gapEvents]
}
