import dayjs from "dayjs"
import { omit } from "es-toolkit"
import { useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Grid, Group } from "@/components"
import { BaseCalendarEvent } from "@/components/Calendar"
import { Form, Submit, FormConsumer, type FormConsumerState } from "@/components/Form"
import { TextInput, SplitDateTimeInput } from "@/components/Inputs"
import { CategoriesDropdown, ServiceTypesDropdown } from "@/components/Inputs/Dropdowns"
import { type ExpandablePattern, type ScheduleRecurrenceResources } from "@/features/CalendarSchedule"
import {
	ExplanationModal,
	previewScheduleAlerts,
	useScheduleAlertExplanation,
} from "@/features/ScheduleAlerts"
import { categorySlug, isNonEmptyString } from "@/lib"
import { nearestHalfHour } from "@/lib/dates"
import { type CalendarEventData, type CalendarEventEditScope } from "@/queries/calendarEvents"
import { useCreateClientCalendarEvent, useUpdateClientCalendarEvent } from "@/queries/clients"

import { EventTotalHours } from "./EventTotalHours"
import {
	buildRecurringPatternsAttributes,
	defaultRecurrenceConfig,
	recurrenceConfigFromPatterns,
	type RecurrenceConfig,
} from "./recurrenceConfig"
import { RecurringEditScopePrompt } from "./RecurringEditScopePrompt"
import { RepeatFields } from "./RepeatFields"
import { ShiftAssigneeSelect } from "./ShiftAssigneeSelect"
import { clientParticipantIds, clientParticipants, initialShiftClientIds } from "./shiftClientParticipants"
import { ShiftClientsSelect } from "./ShiftClientsSelect"

const DEFAULT_SERVICE_TYPE_SLUG = "regular"

const CALENDAR_EVENT_SHIFT = categorySlug("Calendar::Event", "Shift")

export type EventData = CalendarEventData

function isEventData(value: Record<string, unknown>): value is EventData {
	if(!Object.prototype.hasOwnProperty.call(value, "calendar_event")) return false
	const calendarEvent = value.calendar_event
	if(typeof calendarEvent !== "object" || calendarEvent === null) return false
	return true
}

function getEmployeeIdFromResources(resources: BaseCalendarEvent["resources"]): string {
	if(typeof resources !== "object" || resources === null || !("employee" in resources)) return ""
	const employee = resources.employee
	if(typeof employee !== "object" || employee === null || !("id" in employee)) return ""
	return typeof employee.id === "string" ? employee.id : ""
}

function getSupportContactIdFromResources(resources: BaseCalendarEvent["resources"]): string {
	if(typeof resources !== "object" || resources === null || !("support_contact" in resources)) return ""
	const supportContact = resources.support_contact
	if(typeof supportContact !== "object" || supportContact === null || !("id" in supportContact)) return ""
	return typeof supportContact.id === "string" ? supportContact.id : ""
}

function getEmployeeNameFromResources(resources: BaseCalendarEvent["resources"]): string {
	if(typeof resources !== "object" || resources === null || !("employee" in resources)) return ""
	const employee = resources.employee
	if(typeof employee !== "object" || employee === null || !("name" in employee)) return ""
	return typeof employee.name === "string" ? employee.name : ""
}

function getShiftServiceTypeIdFromResources(resources: BaseCalendarEvent["resources"]): string {
	if(typeof resources !== "object" || resources === null || !("shift" in resources)) return ""
	const shift = resources.shift
	if(typeof shift !== "object" || shift === null || !("service_type_id" in shift)) return ""
	return typeof shift.service_type_id === "string" ? shift.service_type_id : ""
}

function getCategorySlugFromResources(resources: BaseCalendarEvent["resources"]): string {
	if(typeof resources !== "object" || resources === null || !("category" in resources)) return ""
	const category = resources.category
	if(typeof category !== "object" || category === null || !("slug" in category)) return ""
	return typeof category.slug === "string" ? category.slug : ""
}

function getShiftIdFromResources(resources: BaseCalendarEvent["resources"]): string {
	if(typeof resources !== "object" || resources === null || !("shift" in resources)) return ""
	const shift = resources.shift
	if(typeof shift !== "object" || shift === null || !("id" in shift)) return ""
	return typeof shift.id === "string" ? shift.id : ""
}

function getRecurrenceResources(
	resources: BaseCalendarEvent["resources"],
): ScheduleRecurrenceResources | undefined {
	if(typeof resources !== "object" || resources === null || !("recurrence" in resources)) return undefined
	const recurrence = resources.recurrence
	if(typeof recurrence !== "object" || recurrence === null) return undefined
	if(!("masterId" in recurrence) || !("occurrenceStartsAt" in recurrence) || !("isRecurring" in recurrence)) {
		return undefined
	}
	if(typeof recurrence.masterId !== "string") return undefined
	if(typeof recurrence.occurrenceStartsAt !== "string") return undefined
	if(typeof recurrence.isRecurring !== "boolean") return undefined

	const patterns: ExpandablePattern[] = []
	if("patterns" in recurrence && Array.isArray(recurrence.patterns)) {
		for(const pattern of recurrence.patterns) {
			if(typeof pattern === "object" && pattern !== null) {
				patterns.push(pattern)
			}
		}
	}

	return {
		masterId: recurrence.masterId,
		occurrenceStartsAt: recurrence.occurrenceStartsAt,
		isRecurring: recurrence.isRecurring,
		patterns,
	}
}

function isAbortError(error: unknown) {
	return typeof error === "object"
		&& error !== null
		&& "name" in error
		&& error.name === "AbortError"
}

export type EventFormClient = Schema.ClientsPersisted
	& Partial<Pick<Schema.ClientsShow, "clients_attendants" | "current_manager" | "support_contacts" | "household" | "shift_templates">>

function getClientsFromResources(resources: BaseCalendarEvent["resources"]): EventFormClient[] | undefined {
	if(typeof resources !== "object" || resources === null || !("clients" in resources)) return undefined
	const clients = resources.clients
	if(!Array.isArray(clients) || clients.length === 0) return undefined
	return clients
}

interface ClientEventFormProps {
	client: EventFormClient
	memberClients?: EventFormClient[]
	initialClientIds?: string[]
	directors?: Schema.EmployeesPersisted[]
	event?: BaseCalendarEvent
	selectedDate?: Date
	selectedEndDate?: Date
	onSuccess?: (event?: Schema.CalendarEventsShow) => void
	onShiftSaved?: (shiftId: string) => void
	onError?: () => void
	onChange?: (data: EventData) => void
	onCancel?: () => void
}

export function EventForm({
	client,
	memberClients,
	initialClientIds,
	directors = [],
	event: existingEvent,
	selectedDate = nearestHalfHour(),
	selectedEndDate,
	onSuccess,
	onShiftSaved,
	onError,
	onChange,
	onCancel,
}: ClientEventFormProps) {
	const { t } = useTranslation()
	const isEdit = existingEvent !== undefined
	const recurrence = existingEvent ? getRecurrenceResources(existingEvent.resources) : undefined
	const masterEventId = recurrence?.masterId ?? (existingEvent ? String(existingEvent.id) : "")
	const existingCategorySlug = existingEvent ? getCategorySlugFromResources(existingEvent.resources) : ""
	const initialEventType = existingCategorySlug || CALENDAR_EVENT_SHIFT
	const [eventType, setEventType] = useState<string>(initialEventType)
	const isShiftType = eventType === CALENDAR_EVENT_SHIFT
	const [repeatConfig, setRepeatConfig] = useState<RecurrenceConfig>(() => {
		if(existingEvent) {
			const resources = getRecurrenceResources(existingEvent.resources)
			return recurrenceConfigFromPatterns(resources?.patterns, existingEvent.start)
		}
		return defaultRecurrenceConfig(selectedDate)
	})
	const [choosingScope, setChoosingScope] = useState(false)
	const repeatConfigRef = useRef(repeatConfig)
	const scopeResolverRef = useRef<((scope: CalendarEventEditScope | null) => void) | null>(null)
	const householdSlug = client.household?.slug
	const createEvent = useCreateClientCalendarEvent({ params: { slug: client.slug, householdSlug } })
	const updateEvent = useUpdateClientCalendarEvent({
		params: { slug: client.slug, id: masterEventId, householdSlug },
	})
	const pickableClients = !isEdit && memberClients && memberClients.length > 1 ? memberClients : undefined
	const [initialParticipantIds] = useState<string[]>(() => {
		if(!pickableClients) return [client.id]
		return initialShiftClientIds(pickableClients.map(member => member.id), initialClientIds)
	})
	const [selectedClientIds, setSelectedClientIds] = useState<string[]>(initialParticipantIds)
	const assigneeClients = useMemo(() => {
		if(pickableClients) {
			return pickableClients.filter(member => selectedClientIds.includes(member.id))
		}
		return (existingEvent ? getClientsFromResources(existingEvent.resources) : undefined) ?? [client]
	}, [client, existingEvent, pickableClients, selectedClientIds])
	const scheduleAlertExplanation = useScheduleAlertExplanation()

	const initialData = useMemo<EventData>(() => {
		const baseParticipants = clientParticipants(initialParticipantIds)
		if(isEdit && existingEvent && initialEventType !== CALENDAR_EVENT_SHIFT) {
			return {
				calendar_event: {
					id: masterEventId,
					category_slug: initialEventType,
					name: existingEvent.title,
					all_day: existingEvent.allDay ?? false,
					starts_at: dayjs(existingEvent.start).toISOString(),
					ends_at: dayjs(existingEvent.end).toISOString(),
					notes: "",
					event_participants: baseParticipants,
				},
			}
		}
		if(isEdit && existingEvent) {
			const employeeId = getEmployeeIdFromResources(existingEvent.resources)
			const supportContactId = getSupportContactIdFromResources(existingEvent.resources)
			const serviceTypeId = getShiftServiceTypeIdFromResources(existingEvent.resources)
			return {
				calendar_event: {
					id: masterEventId,
					category_slug: CALENDAR_EVENT_SHIFT,
					name: existingEvent.title,
					all_day: existingEvent.allDay ?? false,
					starts_at: dayjs(existingEvent.start).toISOString(),
					ends_at: dayjs(existingEvent.end).toISOString(),
					notes: "",
					shift: {
						employee_id: employeeId,
						support_contact_id: supportContactId,
						service_type_id: serviceTypeId || DEFAULT_SERVICE_TYPE_SLUG,
					},
					event_participants: baseParticipants,
				},
			}
		}
		const start = selectedDate
		return {
			calendar_event: {
				category_slug: CALENDAR_EVENT_SHIFT,
				starts_at: dayjs(start).toISOString(),
				ends_at: dayjs(selectedEndDate ?? dayjs(start).add(8, "hours")).toISOString(),
				notes: "",
				shift: { employee_id: "", support_contact_id: "", service_type_id: DEFAULT_SERVICE_TYPE_SLUG },
				event_participants: baseParticipants,
			},
		}
	}, [existingEvent, initialEventType, initialParticipantIds, isEdit, masterEventId, selectedDate, selectedEndDate])

	const currentEmployee = existingEvent
		? {
			id: getEmployeeIdFromResources(existingEvent.resources),
			name: getEmployeeNameFromResources(existingEvent.resources),
		}
		: null

	const handleChange = (state: FormConsumerState) => {
		const raw = state.getFormData()
		if(!isEventData(raw)) return
		const data = raw
		const slug = data.calendar_event.category_slug
		if(isNonEmptyString(slug)) {
			setEventType(slug)
		}
		if(pickableClients) {
			const participants = data.calendar_event.event_participants_attributes ?? data.calendar_event.event_participants
			const ids = clientParticipantIds(participants)
			if(ids.length > 0) setSelectedClientIds(ids)
		}
		onChange?.(data)
	}

	const handleRepeatChange = (next: RecurrenceConfig) => {
		repeatConfigRef.current = next
		setRepeatConfig(next)
	}

	const promptForEditScope = () => {
		setChoosingScope(true)
		return new Promise<CalendarEventEditScope | null>((resolve) => {
			scopeResolverRef.current = (scope) => {
				scopeResolverRef.current = null
				setChoosingScope(false)
				resolve(scope)
			}
		})
	}

	const resolveEditScope = (scope: CalendarEventEditScope | null) => {
		scopeResolverRef.current?.(scope)
	}

	const submitWith = async (data: EventData) => {
		const calendarEvent = data.calendar_event
		const existingParticipants = calendarEvent.event_participants_attributes
			?? calendarEvent.event_participants
		const participants = (existingParticipants && existingParticipants.length > 0)
			? existingParticipants
			: [{ participant_type: "Client", participant_id: client.id }]
		const usesRailsAttributes = Object.prototype.hasOwnProperty.call(calendarEvent, "shift_attributes")
			|| Object.prototype.hasOwnProperty.call(calendarEvent, "event_participants_attributes")

		const isShiftEvent = (calendarEvent.category_slug ?? eventType) === CALENDAR_EVENT_SHIFT

		let editScope: CalendarEventEditScope = "all"
		const wasRecurring = !isShiftEvent && recurrence?.isRecurring === true
		if(isEdit && wasRecurring) {
			const chosen = await promptForEditScope()
			if(chosen === null) {
				const abortError = new Error("Aborted")
				abortError.name = "AbortError"
				throw abortError
			}
			editScope = chosen
		}

		const startsAt = calendarEvent.starts_at ?? existingEvent?.start ?? selectedDate
		const builtPatterns = isShiftEvent
			? undefined
			: buildRecurringPatternsAttributes(
				repeatConfigRef.current,
				startsAt,
				wasRecurring && recurrence
					? { shiftWeekdaysFrom: recurrence.occurrenceStartsAt }
					: undefined,
			)
		const includePatterns = !isShiftEvent && (!isEdit || editScope !== "one")
		const recurringPatterns = includePatterns
			? (builtPatterns ?? (wasRecurring || repeatConfigRef.current.enabled ? [] : undefined))
			: undefined

		const editFields = isEdit
			? {
				edit_scope: editScope,
				...(wasRecurring && recurrence
					? { occurrence_starts_at: recurrence.occurrenceStartsAt }
					: {}),
			}
			: {}

		const baseCalendarEvent = omit(calendarEvent, [
			"shift",
			"shift_attributes",
			"event_participants",
			"event_participants_attributes",
			"recurring_patterns",
			"recurring_patterns_attributes",
		])

		const allDay = isShiftEvent ? false : Boolean(calendarEvent.all_day)

		const nextCalendarEvent: EventData["calendar_event"] = usesRailsAttributes
			? {
				...baseCalendarEvent,
				all_day: allDay,
				event_participants_attributes: participants,
				...(isShiftEvent && calendarEvent.shift_attributes
					? { shift_attributes: calendarEvent.shift_attributes }
					: isShiftEvent && calendarEvent.shift
						? { shift_attributes: calendarEvent.shift }
						: {}),
				...(recurringPatterns !== undefined
					? { recurring_patterns_attributes: recurringPatterns }
					: {}),
				...editFields,
			}
			: {
				...baseCalendarEvent,
				all_day: allDay,
				event_participants: participants,
				...(isShiftEvent && calendarEvent.shift ? { shift: calendarEvent.shift } : {}),
				...(recurringPatterns !== undefined
					? { recurring_patterns: recurringPatterns }
					: {}),
				...editFields,
			}

		const payload: EventData = {
			...data,
			calendar_event: nextCalendarEvent,
		}

		const isShiftAssignee = Boolean(
			nextCalendarEvent.shift_attributes?.employee_id ||
			nextCalendarEvent.shift?.employee_id,
		)
		if(isShiftEvent && isShiftAssignee && !payload.scheduling_explanation) {
			const preview = await previewScheduleAlerts(payload, {
				excludeEventId: isEdit ? masterEventId : undefined,
				excludeShiftId: isEdit && existingEvent
					? getShiftIdFromResources(existingEvent.resources) || undefined
					: undefined,
			})
			if(preview.alerts.length > 0) {
				const explanation = await scheduleAlertExplanation.promptForExplanation(preview.alerts)
				if(explanation === null) {
					const abortError = new Error("Aborted")
					abortError.name = "AbortError"
					throw abortError
				}
				if(explanation) payload.scheduling_explanation = explanation
			}
		}

		const mutation = isEdit ? updateEvent.mutateAsync(payload) : createEvent.mutateAsync(payload)

		return mutation
			.then((savedEvent) => {
				const shiftId = savedEvent.shift?.id
				if(isShiftEvent && shiftId) onShiftSaved?.(shiftId)
				onSuccess?.(savedEvent)
				return undefined
			})
			.catch((error: unknown) => {
				if(!isAbortError(error)) {
					onError?.()
				}
				throw error
			})
	}

	const repeatMinDate = dayjs(existingEvent?.start ?? selectedDate).startOf("day").toDate()

	return (
		<>
			<Form<EventData>
				initialData={ initialData }
				railsAttributes={ true }
				submitWith={ submitWith }
			>
				<FormConsumer onChange={ handleChange } />

				{ choosingScope
					? (
						<RecurringEditScopePrompt
							onChoose={ resolveEditScope }
							onCancel={ () => resolveEditScope(null) }
						/>
					)
					: (
						<Grid>

							<Grid.Col>
								<CategoriesDropdown
									label={ t("views.clients.schedule.event_form.event_type") }
									name="calendar_event.category_slug"
									categoryType="Calendar::Event"
									valueKey="slug"
									defaultValue={ initialEventType }
									includeSlug={ existingCategorySlug || undefined }
									comboboxProps={ { withinPortal: false } }
									clearable={ false }
								/>
							</Grid.Col>

							{ pickableClients &&
								<Grid.Col>
									<ShiftClientsSelect clients={ pickableClients } />
								</Grid.Col>
							}

							{ isShiftType &&
							<>
								<Grid.Col>
									<ShiftAssigneeSelect
										client={ assigneeClients }
										directors={ directors }
										currentEmployee={ currentEmployee?.id ? currentEmployee : null }
									/>
								</Grid.Col>
								<Grid.Col>
									<ServiceTypesDropdown
										label={ t("views.clients.schedule.event_form.shift_type") }
										name="calendar_event.shift.service_type_id"
										valueKey="slug"
										defaultValue={ DEFAULT_SERVICE_TYPE_SLUG }
										comboboxProps={ { withinPortal: false } }
										clearable={ false }
									/>
								</Grid.Col>
								<Grid.Col>
									<TextInput
										label={ t("views.clients.schedule.event_form.notes") }
										name="calendar_event.notes"
									/>
								</Grid.Col>
							</>
							}

							{ !isShiftType &&
							<Grid.Col>
								<TextInput
									label={ t("views.clients.schedule.event_form.event_title") }
									name="calendar_event.name"
								/>
							</Grid.Col>
							}

							<SplitDateTimeInput name="calendar_event.starts_at">
								<Grid.Col span={ 6 }>
									<SplitDateTimeInput.Date label={ t("views.common.dates.start_date") } />
								</Grid.Col>
								<Grid.Col span={ 6 }>
									<SplitDateTimeInput.Time label={ t("views.common.dates.start_time") } />
								</Grid.Col>
							</SplitDateTimeInput>

							<SplitDateTimeInput name="calendar_event.ends_at">
								<Grid.Col span={ 6 }>
									<SplitDateTimeInput.Date label={ t("views.common.dates.end_date") } />
								</Grid.Col>
								<Grid.Col span={ 6 }>
									<SplitDateTimeInput.Time label={ t("views.common.dates.end_time") } />
								</Grid.Col>
							</SplitDateTimeInput>

							<EventTotalHours />

							{ !isShiftType && (
								<RepeatFields
									value={ repeatConfig }
									onChange={ handleRepeatChange }
									minDate={ repeatMinDate }
								/>
							) }

							<Grid.Col>
								<Group style={ { width: "100%" } }>
									<Box style={ { flex: 1, minWidth: 0 } }>
										<Submit>{ t("views.clients.schedule.event_form.save_shift") }</Submit>
									</Box>
									{ onCancel && (
										<Button variant="default" onClick={ onCancel } type="button">
											{ t("views.common.actions.cancel") }
										</Button>
									) }
								</Group>
							</Grid.Col>
						</Grid>
					) }
			</Form>
			<ExplanationModal
				opened={ scheduleAlertExplanation.opened }
				alerts={ scheduleAlertExplanation.alerts }
				onConfirm={ scheduleAlertExplanation.confirm }
				onCancel={ scheduleAlertExplanation.cancel }
			/>
		</>
	)
}
