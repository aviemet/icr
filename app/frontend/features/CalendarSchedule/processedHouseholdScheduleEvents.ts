import { type BaseCalendarEvent } from "@/components/Calendar"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"

import { shiftEventColor } from "./attendantColor"
import { scheduleEventBase, scheduleEventResourceFields, type ScheduleEventResourceFields } from "./scheduleEvent"
import { type useSpecialEventAdornments } from "./specialEventAdornments"

export type HouseholdScheduleResources = Record<string, object> & Partial<ScheduleEventResourceFields> & {
	client?: EventFormClient
	clients?: EventFormClient[]
	employee?: Schema.EmployeesPersisted | Schema.EmployeesOptions
	support_contact?: Schema.ClientSupportContactsPersisted
}

export function processedHouseholdScheduleEvents(
	events: Schema.CalendarEventsHousehold[],
	scheduleClientsById: Map<string, EventFormClient>,
	scopedClient: EventFormClient | undefined,
	nonShiftAdornments: ReturnType<typeof useSpecialEventAdornments>["nonShift"],
): BaseCalendarEvent<HouseholdScheduleResources>[] {
	return events.map((event) => {
		const eventClients: EventFormClient[] = (event.clients ?? []).map(
			eventClient => scheduleClientsById.get(eventClient.id) ?? eventClient,
		)
		const client = scopedClient ?? eventClients[0]
		const hasShift = Boolean(event.shift)
		const employee = event.shift?.employee
		const supportContact = event.shift?.support_contact
		const hasSupportContact = supportContact !== undefined && supportContact !== null
		const totalClients = eventClients.length
		const clientInitial = client?.first_name?.trim()?.[0] || client?.full_name?.trim()?.[0] || client?.name?.trim()?.[0]
		const indicatorLabel = totalClients > 1 ? "+" : (clientInitial ? clientInitial.toUpperCase() : undefined)
		const resources: HouseholdScheduleResources = scheduleEventResourceFields(event)
		if(client) resources.client = client
		if(eventClients.length > 0) resources.clients = eventClients
		if(employee) resources.employee = employee
		if(hasSupportContact) resources.support_contact = supportContact

		return {
			...scheduleEventBase(event, nonShiftAdornments),
			title: hasSupportContact
				? (supportContact?.name || event.name || "")
				: hasShift && client
					? (client.full_name || client.name)
					: (event.name ?? ""),
			dailyTotalGroupIds: eventClients.map(eventClient => eventClient.id),
			color: shiftEventColor({
				client,
				employee,
				serviceTypeColor: event.shift?.service_type?.color,
				isShift: hasShift,
			}),
			...(scopedClient ? {} : { indicatorColor: client?.color, indicatorLabel }),
			resources,
		}
	})
}
