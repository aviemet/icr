export interface ShiftAssigneePerson {
	id: string
	name?: string
	color?: string
	person?: { name?: string }
}

export interface ShiftAssigneeAssignment {
	role?: "attendant" | "backup"
	starts_at?: string | Date | null
	attendant: ShiftAssigneePerson
}

export interface ShiftAssigneeClient {
	clients_attendants?: ShiftAssigneeAssignment[]
	current_manager?: ShiftAssigneePerson | null
	support_contacts?: Array<{ id: string, name: string }>
}

export interface ShiftAssigneeLabels {
	attendants: string
	backups: string
	facilitator: string
	directors: string
	naturalSupport: string
}

export interface ShiftAssigneeOption {
	value: string
	label: string
	color?: string
}

export interface ShiftAssigneeGroup {
	group: string
	items: ShiftAssigneeOption[]
}

export type ShiftAssigneeOptions = Array<ShiftAssigneeOption | ShiftAssigneeGroup>

function personName(person: ShiftAssigneePerson) {
	return person.person?.name || person.name || ""
}

function hasStarted(startsAt: string | Date | null | undefined, now: Date) {
	if(startsAt === null || startsAt === undefined || startsAt === "") return false
	const time = startsAt instanceof Date ? startsAt.getTime() : new Date(startsAt).getTime()
	if(Number.isNaN(time)) return false
	return time <= now.getTime()
}

export function employeeAssigneeValue(employeeId: string) {
	return `employee:${employeeId}`
}

export function supportAssigneeValue(supportContactId: string) {
	return `support:${supportContactId}`
}

export function shiftAssigneeValue(employeeId: string, supportContactId: string) {
	if(supportContactId !== "") return supportAssigneeValue(supportContactId)
	if(employeeId !== "") return employeeAssigneeValue(employeeId)
	return null
}

export function assigneeIdsFromValue(value: string | null) {
	if(value === null || value === "") {
		return { employeeId: "", supportContactId: "" }
	}
	if(value.startsWith("support:")) {
		return { employeeId: "", supportContactId: value.slice("support:".length) }
	}
	if(value.startsWith("employee:")) {
		return { employeeId: value.slice("employee:".length), supportContactId: "" }
	}
	return { employeeId: "", supportContactId: "" }
}

export function findShiftAssigneeOption(
	options: ShiftAssigneeOptions,
	value: string | null,
) {
	if(value === null || value === "") return undefined

	for(const entry of options) {
		if("items" in entry) {
			const match = entry.items.find(item => item.value === value)
			if(match) return match
		} else if(entry.value === value) {
			return entry
		}
	}

	return undefined
}

function pushEmployee(
	items: ShiftAssigneeOption[],
	seenEmployeeIds: Set<string>,
	person: ShiftAssigneePerson,
) {
	if(seenEmployeeIds.has(person.id)) return
	seenEmployeeIds.add(person.id)
	items.push({
		value: employeeAssigneeValue(person.id),
		label: personName(person),
		color: person.color,
	})
}

export function shiftAssigneeOptions({
	client,
	directors,
	labels,
	now = new Date(),
	currentEmployee,
}: {
	client: ShiftAssigneeClient | ShiftAssigneeClient[]
	directors: ShiftAssigneePerson[]
	labels: ShiftAssigneeLabels
	now?: Date
	currentEmployee?: ShiftAssigneePerson | null
}): ShiftAssigneeOptions {
	const seenEmployeeIds = new Set<string>()
	const attendantItems: ShiftAssigneeOption[] = []
	const backupItems: ShiftAssigneeOption[] = []
	const facilitatorItems: ShiftAssigneeOption[] = []
	const directorItems: ShiftAssigneeOption[] = []
	const clients = Array.isArray(client) ? client : [client]

	for(const source of clients) {
		for(const assignment of source.clients_attendants ?? []) {
			if(!hasStarted(assignment.starts_at, now)) continue
			const items = assignment.role === "backup" ? backupItems : attendantItems
			pushEmployee(items, seenEmployeeIds, assignment.attendant)
		}
	}

	for(const source of clients) {
		if(source.current_manager) {
			pushEmployee(facilitatorItems, seenEmployeeIds, source.current_manager)
		}
	}

	for(const director of directors) {
		pushEmployee(directorItems, seenEmployeeIds, director)
	}

	const supportContacts = clients.length === 1 ? (clients[0].support_contacts ?? []) : []
	const supportItems: ShiftAssigneeOption[] = supportContacts.map(contact => ({
		value: supportAssigneeValue(contact.id),
		label: contact.name,
	}))

	const groups: ShiftAssigneeGroup[] = [
		{ group: labels.attendants, items: attendantItems },
		{ group: labels.backups, items: backupItems },
		{ group: labels.facilitator, items: facilitatorItems },
		{ group: labels.directors, items: directorItems },
		{ group: labels.naturalSupport, items: supportItems },
	].filter(group => group.items.length > 0)

	if(currentEmployee && !seenEmployeeIds.has(currentEmployee.id)) {
		return [
			{
				value: employeeAssigneeValue(currentEmployee.id),
				label: personName(currentEmployee),
				color: currentEmployee.color,
			},
			...groups,
		]
	}

	return groups
}
