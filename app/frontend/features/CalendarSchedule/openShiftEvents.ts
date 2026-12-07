import { BaseCalendarEvent, EventResources } from "@/components/Calendar"

import { type CoverageInterval, OPEN_SHIFT_COLOR } from "./coverage"

interface OpenShiftEventOptions<TEventResources extends EventResources> {
	clientId: string
	title: string
	adornments: Pick<BaseCalendarEvent, "borderLeftColor" | "barLeftColor" | "barRightColor">
	resources: TEventResources
}

export function openShiftEvents<TEventResources extends EventResources>(
	gaps: CoverageInterval[],
	{ clientId, title, adornments, resources }: OpenShiftEventOptions<TEventResources>,
): BaseCalendarEvent<TEventResources>[] {
	return gaps.map(gap => ({
		id: `open-shift-${clientId}-${gap.start.toISOString()}`,
		title,
		start: gap.start,
		end: gap.end,
		allDay: false,
		open: true,
		dailyTotalGroupIds: [clientId],
		color: OPEN_SHIFT_COLOR,
		...adornments,
		resources,
	}))
}
