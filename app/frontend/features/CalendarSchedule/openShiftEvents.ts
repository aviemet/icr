import { BaseCalendarEvent, EventResources } from "@/components/Calendar"

import { type CoverageInterval, OPEN_SHIFT_COLOR } from "./coverage"

interface OpenShiftEventOptions<TEventResources extends EventResources> {
	clientId: string
	title: string
	borderColor: string
	resources: TEventResources
}

export function openShiftEvents<TEventResources extends EventResources>(
	gaps: CoverageInterval[],
	{ clientId, title, borderColor, resources }: OpenShiftEventOptions<TEventResources>,
): BaseCalendarEvent<TEventResources>[] {
	return gaps.map(gap => ({
		id: `open-shift-${clientId}-${gap.start.toISOString()}`,
		title,
		start: gap.start,
		end: gap.end,
		allDay: false,
		open: true,
		color: OPEN_SHIFT_COLOR,
		borderColor,
		resources,
	}))
}
