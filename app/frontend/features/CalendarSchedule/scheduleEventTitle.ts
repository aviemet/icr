import { type useEventTitleFormatter } from "@/lib/hooks/useEventTitleFormatter"

type ScheduleTitleFormatter = ReturnType<typeof useEventTitleFormatter>
type ScheduleTitleSubject = NonNullable<Parameters<ScheduleTitleFormatter>[1]>

export interface ScheduleTitleAssignment {
	support_contact?: Schema.ClientSupportContactsPersisted
	employee?: Schema.EmployeesPersisted | Record<string, never>
}

export function scheduleEventTitle(
	formatEventTitle: ScheduleTitleFormatter,
	event: Parameters<ScheduleTitleFormatter>[0] & { open?: boolean },
	assignment: ScheduleTitleAssignment | undefined,
	fallbackSubject?: ScheduleTitleSubject,
) {
	if(event.open === true) {
		return formatEventTitle(event, event.title)
	}

	const supportContact = assignment?.support_contact
	if(supportContact?.person) {
		return formatEventTitle(event, supportContact.person)
	}

	const employee = assignment?.employee
	if(employee && "id" in employee && typeof employee.id === "string") {
		return formatEventTitle(event, employee)
	}

	return formatEventTitle(event, fallbackSubject ?? event.title)
}
