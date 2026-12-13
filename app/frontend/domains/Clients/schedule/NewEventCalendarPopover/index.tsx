import dayjs from "dayjs"
import { isEmpty } from "es-toolkit/compat"
import { useCallback, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"

import { BaseCalendarEvent, useCalendarContext } from "@/components/Calendar"
import { EventForm, type EventData, type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import {
	findShiftAssigneeOption,
	shiftAssigneeOptions,
	shiftAssigneeValue,
} from "@/domains/Clients/schedule/EventForm/shiftAssigneeOptions"

interface ScheduleResources {
	[key: string]: object
	employee: Partial<Schema.Employee>
	client: EventFormClient
}

interface EventCalendarPopoverProps {
	client: EventFormClient
	memberClients?: EventFormClient[]
	initialClientIds?: string[]
	directors?: Schema.EmployeesPersisted[]
	selectedDate: Date
	onShiftSaved?: (shiftId: string) => void
}

export function EventCalendarPopover({ client, memberClients, initialClientIds, directors = [], selectedDate, onShiftSaved }: EventCalendarPopoverProps) {
	const { t } = useTranslation()
	const { upsertDraftEvent, patchDraftEvent, removeDraftEvent, closePopover } = useCalendarContext()
	const draftIdRef = useRef<string>(crypto.randomUUID())
	const newShiftTitle = t("views.clients.schedule.new_shift")

	const handleFormChange = useCallback((data: EventData) => {
		const assigneeLabels = {
			attendants: t("views.clients.schedule.event_form.assignee_groups.attendants"),
			backups: t("views.clients.schedule.event_form.assignee_groups.backups"),
			facilitator: t("views.clients.schedule.event_form.assignee_groups.facilitator"),
			directors: t("views.clients.schedule.event_form.assignee_groups.directors"),
			naturalSupport: t("views.clients.schedule.event_form.assignee_groups.natural_support"),
		}
		const calendarEvent = data.calendar_event
		const startsAt = calendarEvent?.starts_at
		const endsAt = calendarEvent?.ends_at
		const employeeId = calendarEvent?.shift?.employee_id ?? ""
		const supportContactId = calendarEvent?.shift?.support_contact_id ?? ""

		const draftId = draftIdRef.current
		const patchData: Partial<BaseCalendarEvent<ScheduleResources>> = {}

		if(!isEmpty(startsAt)) {
			patchData.start = dayjs(startsAt).toDate()
		}

		if(!isEmpty(endsAt)) {
			patchData.end = dayjs(endsAt).toDate()
		}

		const selected = findShiftAssigneeOption(
			shiftAssigneeOptions({
				client: memberClients ?? client,
				directors,
				labels: assigneeLabels,
			}),
			shiftAssigneeValue(employeeId, supportContactId),
		)

		if(selected && employeeId !== "") {
			patchData.resources = { employee: { id: employeeId, name: selected.label }, client }
			patchData.color = selected.color
			patchData.title = selected.label || newShiftTitle
		} else if(selected) {
			patchData.resources = { employee: {}, client }
			patchData.color = undefined
			patchData.title = selected.label || newShiftTitle
		} else if(employeeId === "" && supportContactId === "") {
			patchData.resources = { employee: {}, client }
			patchData.color = undefined
			patchData.title = newShiftTitle
		}

		if(Object.keys(patchData).length > 0) {
			patchDraftEvent(draftId, patchData)
		}
	}, [client, directors, memberClients, newShiftTitle, patchDraftEvent, t])

	useEffect(() => {
		const draftId = draftIdRef.current

		upsertDraftEvent({
			id: draftId,
			title: newShiftTitle,
			start: selectedDate,
			end: dayjs(selectedDate).add(8, "hours").toDate(),
			allDay: false,
			resources: { client },
		})

		return () => {
			removeDraftEvent(draftId)
		}
	}, [client, newShiftTitle, removeDraftEvent, selectedDate, upsertDraftEvent])

	return (
		<EventForm
			client={ client }
			memberClients={ memberClients }
			initialClientIds={ initialClientIds }
			directors={ directors }
			selectedDate={ selectedDate }
			onChange={ handleFormChange }
			onShiftSaved={ onShiftSaved }
			onSuccess={ () => {
				removeDraftEvent(draftIdRef.current)
				closePopover()
			} }
		/>
	)
}
