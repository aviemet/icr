import { type BaseCalendarEvent } from "@/components/Calendar"

import { shiftEventColor, type ColorMappedClient } from "./attendantColor"
import { scheduleEventBase, scheduleEventResourceFields, type ScheduleEventResourceFields, type ScheduleEventSource } from "./scheduleEvent"
import { type useSpecialEventAdornments } from "./specialEventAdornments"

export type ClientScheduleResources = Record<string, object> & Partial<ScheduleEventResourceFields> & {
	employee: NonNullable<Schema.ShiftsClient["employee"]> | Record<string, never>
	support_contact?: Schema.ClientSupportContactsPersisted
	client: Schema.ClientsSchedule
}

function hasAssignedEmployee(
	employee: Schema.ShiftsClient["employee"] | undefined | null,
): employee is NonNullable<Schema.ShiftsClient["employee"]> {
	return employee !== undefined && employee !== null && typeof employee.id === "string"
}

export function processedClientScheduleEvents(
	events: Schema.CalendarEventsClient[],
	client: Schema.ClientsSchedule & ColorMappedClient,
	nonShiftAdornments: ReturnType<typeof useSpecialEventAdornments>["nonShift"],
): BaseCalendarEvent<ClientScheduleResources>[] {
	return events.map((event: ScheduleEventSource & Schema.CalendarEventsClient) => {
		const employee = event.shift?.employee
		const supportContact = event.shift?.support_contact
		const hasSupportContact = supportContact !== undefined && supportContact !== null
		const serviceType = event.shift?.service_type
		return {
			...scheduleEventBase(event, nonShiftAdornments),
			title: event.name ?? "",
			color: shiftEventColor({
				client,
				employee,
				serviceTypeColor: serviceType?.color,
				isShift: Boolean(event.shift),
			}),
			resources: {
				employee: hasAssignedEmployee(employee) ? employee : {},
				...(hasSupportContact ? { support_contact: supportContact } : {}),
				client,
				...scheduleEventResourceFields(event),
			},
		}
	})
}
