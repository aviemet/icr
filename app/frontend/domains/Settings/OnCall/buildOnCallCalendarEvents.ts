import { type BaseCalendarEvent } from "@/components/Calendar"
import { vars } from "@/lib"
import { ensureDate } from "@/lib/dates"

import { buildOnCallGaps } from "./buildOnCallGaps"
import { ON_CALL_PERIOD_SOURCE } from "./types"

interface BuildOnCallCalendarEventsOptions {
	assignedLabel: string
	unassignedLabel: string
}

function inclusiveEnd(endsAt: Date): Date {
	return new Date(endsAt.getTime() - 1)
}

export function buildOnCallCalendarEvents(
	periods: Schema.OnCallPeriod[],
	{ assignedLabel, unassignedLabel }: BuildOnCallCalendarEventsOptions,
): BaseCalendarEvent[] {
	const shiftEvents = periods.map((period): BaseCalendarEvent => {
		const isAssigned = period.source === ON_CALL_PERIOD_SOURCE.override

		return {
			id: period.id,
			title: isAssigned ? `${period.employee_name} (${assignedLabel})` : period.employee_name,
			start: ensureDate(period.starts_at),
			end: inclusiveEnd(ensureDate(period.ends_at)),
			allDay: true,
			color: period.employee_color ?? vars.colors.gray[6],
		}
	})

	const gapEvents = buildOnCallGaps(periods).map((gap): BaseCalendarEvent => ({
		id: gap.id,
		title: unassignedLabel,
		start: gap.startsAt,
		end: inclusiveEnd(gap.endsAt),
		allDay: true,
		color: vars.colors.orange[7],
	}))

	return [...shiftEvents, ...gapEvents]
}
