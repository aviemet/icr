import dayjs from "dayjs"

import { type BaseCalendarEvent } from "@/components/Calendar"

import {
	combineDateAndTime,
	dayOfWeekFromDate,
	patternDayDate,
} from "./patternAnchor"

export type PatternEntryDraft = {
	id?: string
	day_of_week: number
	starts_at: string
	ends_at: string
	employee_id?: string | null
	service_type_id: string
	_destroy?: boolean
}

const TIME_FORMAT = "HH:mm:ss"

function resourcesFromDraft(entry: PatternEntryDraft) {
	return {
		entry: { id: entry.id ?? "" },
		assignee: { employee_id: entry.employee_id ?? "" },
		service_type: { id: entry.service_type_id },
	}
}

export function entriesToEvents(entries: PatternEntryDraft[]): BaseCalendarEvent[] {
	return entries
		.filter(entry => entry._destroy !== true)
		.map((entry, index) => {
			const day = patternDayDate(entry.day_of_week)
			const start = combineDateAndTime(day, entry.starts_at)
			const end = combineDateAndTime(day, entry.ends_at)
			return {
				id: entry.id ?? `draft-${index}-${entry.day_of_week}-${entry.starts_at}`,
				title: entry.employee_id ? "Shift" : "Open shift",
				start,
				end,
				open: !entry.employee_id,
				resources: resourcesFromDraft(entry),
			}
		})
}

export function eventToEntryDraft(
	event: Pick<BaseCalendarEvent, "id" | "start" | "end" | "resources">,
	defaults: { service_type_id: string },
): PatternEntryDraft {
	const resources = event.resources
	const entryResource = resources && "entry" in resources && typeof resources.entry === "object" && resources.entry !== null
		? resources.entry
		: {}
	const assigneeResource = resources && "assignee" in resources && typeof resources.assignee === "object" && resources.assignee !== null
		? resources.assignee
		: {}
	const serviceTypeResource = resources && "service_type" in resources && typeof resources.service_type === "object" && resources.service_type !== null
		? resources.service_type
		: {}

	const entryId = "id" in entryResource && typeof entryResource.id === "string" && entryResource.id.length > 0
		? entryResource.id
		: undefined
	const employeeId = "employee_id" in assigneeResource && typeof assigneeResource.employee_id === "string"
		? assigneeResource.employee_id
		: ""
	const serviceTypeId = "id" in serviceTypeResource && typeof serviceTypeResource.id === "string"
		? serviceTypeResource.id
		: defaults.service_type_id

	return {
		id: entryId,
		day_of_week: dayOfWeekFromDate(event.start),
		starts_at: dayjs(event.start).format(TIME_FORMAT),
		ends_at: dayjs(event.end).format(TIME_FORMAT),
		employee_id: employeeId || null,
		service_type_id: serviceTypeId,
	}
}

export function serializerEntriesToDrafts(
	entries: Schema.ShiftTemplateEntry[] | undefined,
	defaultServiceTypeId: string,
): PatternEntryDraft[] {
	if(!entries) return []
	return entries.map(entry => ({
		id: entry.id,
		day_of_week: entry.day_of_week ?? 0,
		starts_at: dayjs(entry.starts_at).format(TIME_FORMAT),
		ends_at: dayjs(entry.ends_at).format(TIME_FORMAT),
		employee_id: entry.employee_id ?? null,
		service_type_id: entry.service_type_id || entry.service_type?.id || defaultServiceTypeId,
	}))
}
