import { type BaseCalendarEvent } from "@/components/Calendar"
import { type DateRange } from "@/components/Calendar/views"

import { coverageWindowFor, deriveCoverageGaps } from "./coverage"
import { openShiftEvents } from "./openShiftEvents"
import { type ClientScheduleResources } from "./processedClientScheduleEvents"
import { type useSpecialEventAdornments } from "./specialEventAdornments"

export function clientCoverageGapEvents(
	processedSchedules: BaseCalendarEvent<ClientScheduleResources>[],
	range: DateRange,
	coverage: Schema.ClientsCoverage,
	userTimezone: string,
	client: Schema.ClientsSchedule,
	openShiftTitle: string,
	openShiftAdornments: ReturnType<typeof useSpecialEventAdornments>["openShift"],
): BaseCalendarEvent<ClientScheduleResources>[] {
	const gaps = deriveCoverageGaps(
		processedSchedules
			.filter(event => event.countsTowardDailyTotal)
			.map(event => ({ start: event.start, end: event.end })),
		coverageWindowFor(range, coverage, userTimezone),
	)

	return openShiftEvents(gaps, {
		clientId: client.id,
		title: openShiftTitle,
		adornments: openShiftAdornments,
		resources: { employee: {}, client },
	})
}
