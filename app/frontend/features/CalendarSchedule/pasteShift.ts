import dayjs from "dayjs"

import { type BaseCalendarEvent } from "@/components/Calendar"
import { categorySlug } from "@/lib"
import { type CalendarEventData } from "@/queries/calendarEvents"

export interface CopiedShift {
	employeeId: string
	supportContactId: string
	serviceTypeId: string
	clientIds: string[]
	notes: string
	startsAt: Date
	endsAt: Date
	durationMs: number
	assigneeLabel: string
}

export interface PasteShiftContext {
	date: Date
	time?: Date
}

function resourceRecord(
	resources: BaseCalendarEvent["resources"],
	key: string,
): Record<string, unknown> | undefined {
	if(typeof resources !== "object" || resources === null) return undefined

	const resourcesRecord: Record<string, unknown> = {}
	for(const [entryKey, entryValue] of Object.entries(resources)) {
		resourcesRecord[entryKey] = entryValue
	}
	if(!(key in resourcesRecord)) return undefined

	const value = resourcesRecord[key]
	if(typeof value !== "object" || value === null) return undefined

	const valueRecord: Record<string, unknown> = {}
	for(const [entryKey, entryValue] of Object.entries(value)) {
		valueRecord[entryKey] = entryValue
	}
	return valueRecord
}

function stringField(record: Record<string, unknown>, key: string): string {
	if(!(key in record)) return ""
	const value = record[key]
	return typeof value === "string" ? value : ""
}

function clientIdsFromResources(resources: BaseCalendarEvent["resources"]): string[] {
	if(typeof resources !== "object" || resources === null) return []
	if("clients" in resources && Array.isArray(resources.clients)) {
		const clientIds = resources.clients
			.map(clientRef => typeof clientRef === "object" && clientRef !== null && "id" in clientRef && typeof clientRef.id === "string"
				? clientRef.id
				: "")
			.filter(clientId => clientId !== "")
		if(clientIds.length > 0) return clientIds
	}
	const client = resourceRecord(resources, "client")
	const clientId = client ? stringField(client, "id") : ""
	return clientId ? [clientId] : []
}

export function copiedShiftFromEvent(event: BaseCalendarEvent): CopiedShift | null {
	const resources = event.resources
	if(typeof resources !== "object" || resources === null) return null

	const shift = resourceRecord(resources, "shift")
	const employee = resourceRecord(resources, "employee")
	const supportContact = resourceRecord(resources, "support_contact")

	const serviceTypeId = shift ? stringField(shift, "service_type_id") : ""
	const employeeId = (employee ? stringField(employee, "id") : "")
		|| (shift ? stringField(shift, "employee_id") : "")
	const supportContactId = supportContact ? stringField(supportContact, "id") : ""

	const hasEmployeeResource = Boolean(employee && stringField(employee, "name"))
	const isShift = Boolean(serviceTypeId) || hasEmployeeResource || Boolean(supportContact)
	if(!isShift) return null
	if(!employeeId && !supportContactId) return null

	const clientIds = clientIdsFromResources(resources)
	if(clientIds.length === 0) return null

	const durationMs = event.end.getTime() - event.start.getTime()
	if(durationMs <= 0) return null

	const eventNotes = resourceRecord(resources, "event_notes")
	const notes = eventNotes ? stringField(eventNotes, "text").trim() : ""
	const assigneeLabel = (employee ? stringField(employee, "name") : "")
		|| (supportContact ? stringField(supportContact, "name") : "")
		|| event.title

	return {
		employeeId,
		supportContactId,
		serviceTypeId,
		clientIds,
		notes,
		startsAt: event.start,
		endsAt: event.end,
		durationMs,
		assigneeLabel,
	}
}

export function pasteTimesForContext(
	copiedShift: CopiedShift,
	context: PasteShiftContext,
): { startsAt: Date, endsAt: Date } {
	const originalDayStart = dayjs(copiedShift.startsAt).startOf("day")
	const originalClockOffsetMs = dayjs(copiedShift.startsAt).diff(originalDayStart)
	const startsAt = context.time
		?? dayjs(context.date).startOf("day").add(originalClockOffsetMs, "millisecond").toDate()
	return {
		startsAt,
		endsAt: new Date(startsAt.getTime() + copiedShift.durationMs),
	}
}

export function pasteShiftPayload(
	copiedShift: CopiedShift,
	startsAt: Date,
	endsAt: Date,
): CalendarEventData {
	return {
		calendar_event: {
			category_slug: categorySlug("Calendar::Event", "Shift"),
			all_day: false,
			starts_at: startsAt.toISOString(),
			ends_at: endsAt.toISOString(),
			notes: copiedShift.notes,
			shift_attributes: {
				employee_id: copiedShift.employeeId,
				support_contact_id: copiedShift.supportContactId,
				service_type_id: copiedShift.serviceTypeId,
			},
			event_participants_attributes: copiedShift.clientIds.map(clientId => ({
				participant_type: "Client",
				participant_id: clientId,
			})),
		},
	}
}

function firstStringValue(value: unknown): string | undefined {
	if(typeof value === "string") return value.trim() || undefined
	if(Array.isArray(value)) {
		for(const entry of value) {
			const found = firstStringValue(entry)
			if(found) return found
		}
		return undefined
	}
	if(typeof value === "object" && value !== null) {
		for(const entry of Object.values(value)) {
			const found = firstStringValue(entry)
			if(found) return found
		}
	}
	return undefined
}

export function pasteErrorMessage(error: unknown): string | undefined {
	if(typeof error !== "object" || error === null || !("response" in error)) return undefined
	const response = error.response
	if(typeof response !== "object" || response === null || !("data" in response)) return undefined
	const data = response.data
	if(typeof data !== "object" || data === null) return undefined
	if("errors" in data) {
		const errors = data.errors
		if(typeof errors === "object" && errors !== null && "base" in errors) {
			const fromBase = firstStringValue(errors.base)
			if(fromBase) return fromBase
		}
		const fromErrors = firstStringValue(errors)
		if(fromErrors) return fromErrors
	}
	if("error" in data) return firstStringValue(data.error)
	return undefined
}
