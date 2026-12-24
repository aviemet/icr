import { useMemo } from "react"

import { type DailyTotalGroup, useCalendarContext } from "@/components/Calendar"
import { calculateDailyHours, calculateDailyHoursByGroup } from "@/components/Calendar/lib/calculateDailyHours"
import { calculateOpenDays, calculateOpenDaysByGroup } from "@/components/Calendar/lib/calculateOpenDays"

import { type DailyTotalLine } from "./components/DailyTotals"

interface UseDailyTotalLinesOptions {
	dailyTotalGroups?: DailyTotalGroup[]
	flagIncompleteDailyTotals: boolean
}

export function useDailyTotalLines({ dailyTotalGroups, flagIncompleteDailyTotals }: UseDailyTotalLinesOptions) {
	const { events, localizer } = useCalendarContext()

	const totals = useMemo(() => {
		if(dailyTotalGroups && dailyTotalGroups.length > 0) {
			return {
				groups: dailyTotalGroups,
				minutes: calculateDailyHoursByGroup(events, localizer, dailyTotalGroups),
				openDays: calculateOpenDaysByGroup(events, localizer, dailyTotalGroups),
			}
		}

		return {
			groups: undefined,
			minutes: calculateDailyHours(events, localizer),
			openDays: calculateOpenDays(events, localizer),
		}
	}, [dailyTotalGroups, events, localizer])

	const linesForDay = (dayKey: string): DailyTotalLine[] => {
		if(totals.groups) {
			return totals.groups.map(group => ({
				id: group.id,
				label: group.label,
				color: group.color,
				minutes: totals.minutes.get(group.id)?.get(dayKey) ?? 0,
				isIncomplete: group.flagIncomplete === true && totals.openDays.get(group.id)?.has(dayKey) === true,
			}))
		}

		return [{
			id: "total",
			label: "Total Hours",
			minutes: totals.minutes.get(dayKey) ?? 0,
			isIncomplete: flagIncompleteDailyTotals && totals.openDays.has(dayKey),
		}]
	}

	return { linesForDay, footerLines: totals.groups?.length ?? 1 }
}
