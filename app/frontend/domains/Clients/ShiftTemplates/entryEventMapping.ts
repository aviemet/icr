import dayjs from "dayjs"

import { type BaseCalendarEvent, type EventResources } from "@/components/Calendar"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import {
	type ColorMappedClient,
	type ScheduleTitleEmployee,
	serviceTypeAdornments,
	shiftEventColor,
} from "@/features/CalendarSchedule"
import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"

import {
	combineDateAndTime,
	dayOfWeekFromDate,
	formatPatternClock,
	patternDayDate,
	patternEventEnd,
	patternWeekStart,
} from "./patternAnchor"

export type PatternMemberClient = EventFormClient

export type PatternEntryDraft = {
	id?: string
	day_of_week: number
	starts_at: string
	ends_at: string
	employee_id: string
	service_type_id: string
	client_ids?: string[]
	employee?: ScheduleTitleEmployee
	service_type?: Schema.ServiceType
	_destroy?: boolean
}

export type PatternPresentationCatalog = {
	client: ColorMappedClient
	memberClients?: readonly PatternMemberClient[]
	employees: readonly ScheduleTitleEmployee[]
	serviceTypes: readonly Schema.ServiceType[]
	firstDayOfWeek?: FirstDayOfWeek
}

export type PatternEventResources = EventResources & {
	entry: { id: string }
	assignee: { employee_id: string }
	service_type: { id: string }
	employee: ScheduleTitleEmployee | Record<string, never>
	client?: ColorMappedClient
	clients?: PatternMemberClient[]
	client_ids?: string[]
}

const TIME_FORMAT = "HH:mm:ss"

export function isPatternEventResources(
	resources: EventResources | undefined,
): resources is PatternEventResources {
	return resources !== undefined && "employee" in resources
}

export function patternPresentationEmployees(
	clients: readonly PatternMemberClient[],
	directors: readonly ScheduleTitleEmployee[],
	entries: readonly PatternEntryDraft[],
): ScheduleTitleEmployee[] {
	const byId = new Map<string, ScheduleTitleEmployee>()
	const add = (employee: ScheduleTitleEmployee | null | undefined) => {
		if(employee?.id) byId.set(employee.id, employee)
	}

	clients.forEach((client) => {
		;(client.clients_attendants ?? []).forEach(assignment => add(assignment.attendant))
		add(client.current_manager)
	})
	directors.forEach(add)
	entries.forEach(entry => add(entry.employee))

	return Array.from(byId.values())
}

function resourcesFromDraft(entry: PatternEntryDraft) {
	return {
		entry: { id: entry.id ?? "" },
		assignee: { employee_id: entry.employee_id },
		service_type: { id: entry.service_type_id },
		client_ids: entry.client_ids ?? [],
	}
}

function resolvePatternEmployee(
	entry: PatternEntryDraft,
	catalog: PatternPresentationCatalog | undefined,
): ScheduleTitleEmployee | undefined {
	if(entry.employee?.id === entry.employee_id) return entry.employee
	return catalog?.employees.find(employee => employee.id === entry.employee_id)
}

function resolvePatternServiceType(
	entry: PatternEntryDraft,
	catalog: PatternPresentationCatalog | undefined,
): Schema.ServiceType | undefined {
	if(
		entry.service_type
		&& (entry.service_type.id === entry.service_type_id || entry.service_type.slug === entry.service_type_id)
	) {
		return entry.service_type
	}

	return catalog?.serviceTypes.find(serviceType => (
		serviceType.id === entry.service_type_id || serviceType.slug === entry.service_type_id
	))
}

function resolveEntryClients(
	entry: PatternEntryDraft,
	catalog: PatternPresentationCatalog | undefined,
): PatternMemberClient[] {
	const members = catalog?.memberClients ?? []
	if(members.length === 0) return []

	const selected = members.filter(member => (entry.client_ids ?? []).includes(member.id))
	return selected.length > 0 ? selected : [...members]
}

function householdEventFields(
	entryClients: PatternMemberClient[],
	catalog: PatternPresentationCatalog | undefined,
) {
	if(!catalog?.memberClients || catalog.memberClients.length === 0) {
		return catalog?.client ? { client: catalog.client } : {}
	}

	const displayClient = entryClients[0] ?? catalog.memberClients[0]
	const totalClients = entryClients.length
	const clientInitial = displayClient?.first_name?.trim()?.[0]
		|| displayClient?.full_name?.trim()?.[0]
		|| displayClient?.name?.trim()?.[0]
	const indicatorLabel = totalClients > 1 ? "+" : (clientInitial ? clientInitial.toUpperCase() : undefined)

	return {
		client: displayClient,
		clients: entryClients,
		dailyTotalGroupIds: entryClients.map(member => member.id),
		indicatorColor: displayClient?.color,
		indicatorLabel,
	}
}

function paintPatternEvent(
	entry: PatternEntryDraft,
	index: number,
	start: Date,
	end: Date,
	suffix: string,
	catalog: PatternPresentationCatalog | undefined,
): BaseCalendarEvent<PatternEventResources> {
	const employee = resolvePatternEmployee(entry, catalog)
	const serviceType = resolvePatternServiceType(entry, catalog)
	const entryClients = resolveEntryClients(entry, catalog)
	const displayClient = entryClients[0] ?? catalog?.client
	const householdFields = householdEventFields(entryClients, catalog)
	const resources: PatternEventResources = {
		...resourcesFromDraft(entry),
		employee: employee ?? {},
		...(displayClient ? { client: displayClient } : {}),
		...(entryClients.length > 0 ? { clients: entryClients } : {}),
	}

	return {
		id: `${entry.id ?? `draft-${index}-${entry.day_of_week}-${entry.starts_at}`}${suffix}`,
		title: employee?.full_name ?? employee?.name ?? "",
		start,
		end,
		color: shiftEventColor({
			client: displayClient,
			employee,
			serviceTypeColor: serviceType?.color,
			isShift: true,
		}),
		countsTowardDailyTotal: serviceType?.counts_toward_coverage !== false,
		...serviceTypeAdornments(serviceType),
		...householdFields,
		resources,
	}
}

export function entriesToEvents(
	entries: PatternEntryDraft[],
	catalog?: PatternPresentationCatalog,
): BaseCalendarEvent<PatternEventResources>[] {
	const firstDayOfWeek = catalog?.firstDayOfWeek ?? 0
	const weekStart = patternWeekStart(firstDayOfWeek)
	const weekEnd = dayjs(weekStart).add(7, "day").toDate()

	return entries
		.filter(entry => entry._destroy !== true)
		.flatMap((entry, index) => {
			const day = patternDayDate(entry.day_of_week, firstDayOfWeek)
			const start = combineDateAndTime(day, entry.starts_at)
			const end = patternEventEnd(day, entry.starts_at, entry.ends_at)

			if(end.getTime() > weekEnd.getTime()) {
				return [
					paintPatternEvent(entry, index, start, weekEnd, "", catalog),
					paintPatternEvent(
						entry,
						index,
						weekStart,
						combineDateAndTime(weekStart, entry.ends_at),
						"-wrap",
						catalog,
					),
				]
			}

			return [paintPatternEvent(entry, index, start, end, "", catalog)]
		})
}

export function eventToEntryDraft(
	event: Pick<BaseCalendarEvent, "id" | "start" | "end" | "resources">,
	defaults: { service_type_id: string, client_ids?: string[] },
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
	const employee = resources && "employee" in resources && isScheduleTitleEmployee(resources.employee)
		? resources.employee
		: undefined
	const serviceType = resources && "serviceType" in resources && isServiceType(resources.serviceType)
		? resources.serviceType
		: undefined
	const clientIds = resources && "client_ids" in resources && Array.isArray(resources.client_ids)
		? resources.client_ids.filter((clientId): clientId is string => typeof clientId === "string")
		: (defaults.client_ids ?? [])

	return {
		id: entryId,
		day_of_week: dayOfWeekFromDate(event.start),
		starts_at: dayjs(event.start).format(TIME_FORMAT),
		ends_at: dayjs(event.end).format(TIME_FORMAT),
		employee_id: employeeId,
		service_type_id: serviceTypeId,
		client_ids: clientIds,
		...(employee ? { employee } : {}),
		...(serviceType ? { service_type: serviceType } : {}),
	}
}

function isScheduleTitleEmployee(value: object): value is ScheduleTitleEmployee {
	return "id" in value && typeof value.id === "string" && value.id.length > 0
}

function isServiceType(value: object): value is Schema.ServiceType {
	return "slug" in value && typeof value.slug === "string" && "name" in value
}

export function serializerEntriesToDrafts(
	entries: Schema.ShiftTemplateEntry[] | undefined,
	defaultServiceTypeId: string,
	defaultClientIds: string[] = [],
): PatternEntryDraft[] {
	if(!entries) return []
	return entries.map(entry => ({
		id: entry.id,
		day_of_week: entry.day_of_week ?? 0,
		starts_at: formatPatternClock(entry.starts_at ?? ""),
		ends_at: formatPatternClock(entry.ends_at ?? ""),
		employee_id: entry.employee_id,
		service_type_id: entry.service_type_id || entry.service_type?.id || defaultServiceTypeId,
		client_ids: entry.client_ids?.length ? entry.client_ids : defaultClientIds,
		employee: entry.employee,
		service_type: entry.service_type,
	}))
}

export function patternEntryAttributes(entries: readonly PatternEntryDraft[]) {
	return entries.map(entry => ({
		...(entry.id ? { id: entry.id } : {}),
		day_of_week: entry.day_of_week,
		starts_at: entry.starts_at,
		ends_at: entry.ends_at,
		employee_id: entry.employee_id,
		service_type_id: entry.service_type_id,
		client_ids: entry.client_ids ?? [],
		...(entry._destroy ? { _destroy: true } : {}),
	}))
}
