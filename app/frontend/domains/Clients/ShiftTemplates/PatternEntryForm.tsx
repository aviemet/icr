import dayjs from "dayjs"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Grid, Group } from "@/components"
import { Form, Submit, FormConsumer, type FormConsumerState } from "@/components/Form"
import { SplitDateTimeInput } from "@/components/Inputs"
import { ServiceTypesDropdown } from "@/components/Inputs/Dropdowns"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { DEFAULT_SERVICE_TYPE_SLUG } from "@/domains/Clients/schedule/EventForm/defaultServiceTypeSlug"
import { type ShiftAssigneeClient } from "@/domains/Clients/schedule/EventForm/shiftAssigneeOptions"
import { ShiftAssigneeSelect } from "@/domains/Clients/schedule/EventForm/ShiftAssigneeSelect"
import { clientParticipantIds, clientParticipants, initialShiftClientIds } from "@/domains/Clients/schedule/EventForm/shiftClientParticipants"
import { ShiftClientsSelect } from "@/domains/Clients/schedule/EventForm/ShiftClientsSelect"
import { nearestHalfHour } from "@/lib/dates"
import { type FirstDayOfWeek } from "@/lib/firstDayOfWeek"

import { type PatternEntryDraft } from "./entryEventMapping"
import { combineDateAndTime, dayOfWeekFromDate, patternDayDate, patternEventEnd } from "./patternAnchor"

type PatternEntryFormData = {
	calendar_event: {
		starts_at: string
		ends_at: string
		event_participants: ReturnType<typeof clientParticipants>
		shift: {
			employee_id: string
			support_contact_id: string
			service_type_id: string
		}
	}
}

type PatternEntryFormProps = {
	client: ShiftAssigneeClient
	memberClients?: EventFormClient[]
	directors?: Schema.EmployeesPersisted[]
	initial?: Partial<PatternEntryDraft> & { day_of_week: number, starts_at?: string, ends_at?: string }
	firstDayOfWeek?: FirstDayOfWeek
	onSave: (entry: PatternEntryDraft) => void
	onCancel?: () => void
	onDelete?: () => void
}

export function PatternEntryForm({
	client,
	memberClients,
	directors = [],
	initial,
	firstDayOfWeek = 0,
	onSave,
	onCancel,
	onDelete,
}: PatternEntryFormProps) {
	const { t } = useTranslation()
	const day = patternDayDate(initial?.day_of_week ?? 0, firstDayOfWeek)
	const start = initial?.starts_at
		? combineDateAndTime(day, initial.starts_at)
		: nearestHalfHour(day)
	const end = initial?.ends_at
		? patternEventEnd(day, initial.starts_at ?? start, initial.ends_at)
		: dayjs(start).add(8, "hour").toDate()
	const pickableClients = memberClients && memberClients.length > 1 ? memberClients : undefined
	const memberIds = (pickableClients ?? []).map(member => member.id)
	const [selectedClientIds, setSelectedClientIds] = useState<string[]>(() => {
		if(!pickableClients) return "id" in client && typeof client.id === "string" ? [client.id] : []
		return initialShiftClientIds(memberIds, initial?.client_ids)
	})
	const assigneeClients = useMemo(() => {
		if(!pickableClients) return client
		return pickableClients.filter(member => selectedClientIds.includes(member.id))
	}, [client, pickableClients, selectedClientIds])
	const defaultClientIds = selectedClientIds.length > 0
		? selectedClientIds
		: ("id" in client && typeof client.id === "string" ? [client.id] : [])

	const handleChange = (state: FormConsumerState) => {
		if(!pickableClients) return
		const raw = state.getFormData()
		if(typeof raw !== "object" || raw === null || !("calendar_event" in raw)) return
		const calendarEvent = raw.calendar_event
		if(typeof calendarEvent !== "object" || calendarEvent === null) return
		const participants = "event_participants_attributes" in calendarEvent
			? calendarEvent.event_participants_attributes
			: ("event_participants" in calendarEvent ? calendarEvent.event_participants : undefined)
		const ids = clientParticipantIds(participants)
		if(ids.length > 0) setSelectedClientIds(ids)
	}

	return (
		<Form<PatternEntryFormData>
			railsAttributes={ false }
			initialData={ {
				calendar_event: {
					starts_at: dayjs(start).toISOString(),
					ends_at: dayjs(end).toISOString(),
					event_participants: clientParticipants(defaultClientIds),
					shift: {
						employee_id: initial?.employee_id ?? "",
						support_contact_id: "",
						service_type_id: initial?.service_type?.slug || initial?.service_type_id || DEFAULT_SERVICE_TYPE_SLUG,
					},
				},
			} }
			submitWith={ async (data) => {
				const employeeId = data.calendar_event.shift.employee_id
				if(!employeeId) {
					const message = t("views.shift_templates.form.employee_required")
					throw Object.assign(new Error(message), { errors: { base: message } })
				}
				const clientIds = clientParticipantIds(data.calendar_event.event_participants)
				if(clientIds.length === 0) {
					const message = t("views.shift_templates.form.clients_required")
					throw Object.assign(new Error(message), { errors: { base: message } })
				}
				const startsAt = dayjs(data.calendar_event.starts_at)
				onSave({
					id: initial?.id,
					day_of_week: initial?.day_of_week ?? dayOfWeekFromDate(startsAt.toDate()),
					starts_at: startsAt.format("HH:mm:ss"),
					ends_at: dayjs(data.calendar_event.ends_at).format("HH:mm:ss"),
					employee_id: employeeId,
					service_type_id: data.calendar_event.shift.service_type_id || DEFAULT_SERVICE_TYPE_SLUG,
					client_ids: clientIds,
				})
			} }
		>
			<FormConsumer onChange={ handleChange } />
			<Grid>
				{ pickableClients && (
					<Grid.Col>
						<ShiftClientsSelect clients={ pickableClients } />
					</Grid.Col>
				) }
				<Grid.Col>
					<ShiftAssigneeSelect
						client={ assigneeClients }
						directors={ directors }
						currentEmployee={ null }
						includeNaturalSupport={ false }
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

				<SplitDateTimeInput name="calendar_event.starts_at">
					<Grid.Col span={ 12 }>
						<SplitDateTimeInput.Time label={ t("views.common.dates.start_time") } />
					</Grid.Col>
				</SplitDateTimeInput>

				<SplitDateTimeInput name="calendar_event.ends_at">
					<Grid.Col span={ 12 }>
						<SplitDateTimeInput.Time label={ t("views.common.dates.end_time") } />
					</Grid.Col>
				</SplitDateTimeInput>

				<Grid.Col>
					<Group style={ { width: "100%" } }>
						<Box style={ { flex: 1, minWidth: 0 } }>
							<Submit>{ t("views.shift_templates.form.update") }</Submit>
						</Box>
						{ onCancel && (
							<Button variant="default" onClick={ onCancel } type="button">
								{ t("views.common.actions.cancel") }
							</Button>
						) }
						{ onDelete && (
							<Button color="red" variant="light" onClick={ onDelete } type="button">
								{ t("views.common.actions.delete") }
							</Button>
						) }
					</Group>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
