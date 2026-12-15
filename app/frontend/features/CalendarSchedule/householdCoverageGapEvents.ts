import { type BaseCalendarEvent } from "@/components/Calendar"
import { type DateRange } from "@/components/Calendar/views"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { ensureDate } from "@/lib/dates"

import { coverageWindowFor, deriveCoverageGaps, isCoverageEvent } from "./coverage"
import { openShiftEvents } from "./openShiftEvents"
import { type HouseholdScheduleResources } from "./processedHouseholdScheduleEvents"
import { type useSpecialEventAdornments } from "./specialEventAdornments"

type HouseholdCoverageScope = { kind: "all" } | { kind: "client", clientId: string }

export function householdCoverageGapEvents(
	events: Schema.CalendarEventsHousehold[],
	coverage: Schema.ClientsCoverage[],
	range: DateRange,
	householdClients: Schema.HouseholdsSchedule["clients"],
	scheduleClientsById: Map<string, EventFormClient>,
	scope: HouseholdCoverageScope,
	userTimezone: string,
	openShiftTitle: string,
	openShiftAdornments: ReturnType<typeof useSpecialEventAdornments>["openShift"],
): BaseCalendarEvent<HouseholdScheduleResources>[] {
	return coverage.flatMap((clientCoverage) => {
		if(scope.kind === "client" && clientCoverage.client_id !== scope.clientId) return []
		const client = householdClients.find(member => member.id === clientCoverage.client_id)
		if(!client) return []

		const gaps = deriveCoverageGaps(
			events
				.filter(event => isCoverageEvent(event) && event.clients.some(participant => participant.id === client.id))
				.map(event => ({ start: ensureDate(event.starts_at), end: ensureDate(event.ends_at) })),
			coverageWindowFor(range, clientCoverage, userTimezone),
		)

		return openShiftEvents(gaps, {
			clientId: client.id,
			title: openShiftTitle,
			adornments: openShiftAdornments,
			resources: { client: scheduleClientsById.get(client.id) ?? client },
		}).map(openShift => scope.kind === "client"
			? openShift
			: { ...openShift, indicatorColor: client.color, indicatorLabel: client.first_name?.trim()?.[0]?.toUpperCase() })
	})
}
