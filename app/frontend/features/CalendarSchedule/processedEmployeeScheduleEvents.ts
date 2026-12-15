import { type BaseCalendarEvent } from "@/components/Calendar"

import { scheduleEventBase, scheduleEventResourceFields, type ScheduleEventResourceFields } from "./scheduleEvent"
import { type useSpecialEventAdornments } from "./specialEventAdornments"

const DEFAULT_EVENT_COLOR = "#94a3b8"

export type EmployeeScheduleResources = Record<string, object> & ScheduleEventResourceFields & {
	employee?: Schema.EmployeesPersisted | Schema.EmployeesOptions
	client?: Schema.ClientsOptions
}

export function processedEmployeeScheduleEvents(
	events: Schema.CalendarEventsEmployee[],
	nonShiftAdornments: ReturnType<typeof useSpecialEventAdornments>["nonShift"],
): BaseCalendarEvent<EmployeeScheduleResources>[] {
	return events.map((event) => {
		const client = event.clients?.[0]
		const resources: EmployeeScheduleResources = scheduleEventResourceFields(event)
		if(client) resources.client = client
		return {
			...scheduleEventBase(event, nonShiftAdornments),
			title: client ? (client.full_name || client.name) : (event.name ?? ""),
			color: client?.color ?? DEFAULT_EVENT_COLOR,
			resources,
		}
	})
}
